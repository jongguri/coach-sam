import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { VoiceCall } from "@/components/VoiceCall";
import { getUser } from "@/lib/supabase/server";
import { requestLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { voiceConfigured } from "@/lib/voice/config";

export default function CallPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Call />
    </Suspense>
  );
}

async function Call() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("locale").eq("id", user.id).maybeSingle();
  const locale = await requestLocale(profile?.locale);
  const d = t(locale).call;
  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
        <section>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            {d.title}
            <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-semibold text-sub">{d.beta}</span>
          </h1>
          <p className="mt-1 text-sub">{d.lead}</p>
        </section>
        {voiceConfigured() ? <VoiceCall locale={locale} /> : <p className="card text-sub">{d.notConfigured}</p>}
      </main>
    </>
  );
}
