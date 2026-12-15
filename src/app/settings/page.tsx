import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { getUser } from "@/lib/supabase/server";
import { Header } from "@/components/Header";
import { SettingsForm } from "@/components/SettingsForm";
import { TelegramConnect } from "@/components/TelegramConnect";
import { isCoachStyle } from "@/lib/coach/styles";
import { requestLocale } from "@/lib/locale";
import { telegramConfigured } from "@/lib/telegram/api";
import { findCoach } from "@/lib/coaches";
import { to } from "@/lib/i18n-onboard";
import type { Profile } from "@/lib/types";

export default function SettingsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const profile = data as Profile | null;
  const locale = await requestLocale(profile?.locale);
  const coach = findCoach(profile?.coach_id);
  const d = to(locale).coach;
  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-3xl space-y-6 px-5 py-8">
        {coach && (
          <section className="card flex items-center gap-4">
            <Image src={coach.photo} alt={coach.name[locale]} width={64} height={64} className="h-16 w-16 shrink-0 rounded-full object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-xs tracking-[0.16em] text-brand uppercase">{d.picked}</p>
              <p className="font-display text-xl font-bold">
                {coach.name[locale]} <span className="text-sm font-semibold text-sub">· {d.twin}</span>
              </p>
            </div>
            <Link href="/coach?pick=1" className="btn-ghost shrink-0 text-center text-sm">
              {d.change}
            </Link>
          </section>
        )}
        <SettingsForm
          profile={profile}
          style={profile && isCoachStyle(profile.coach_style) ? profile.coach_style : "balanced"}
          locale={locale}
        >
          <TelegramConnect
            linked={Boolean(profile?.telegram_chat_id)}
            username={profile?.telegram_username ?? null}
            configured={telegramConfigured()}
            locale={locale}
          />
        </SettingsForm>
      </main>
    </>
  );
}
