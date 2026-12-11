import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { getUser } from "@/lib/supabase/server";
import { PRINCIPLES } from "@/lib/coach/principles";
import { t } from "@/lib/i18n";
import { requestLocale } from "@/lib/locale";

export default function PrinciplesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Principles />
    </Suspense>
  );
}

async function Principles() {
  const { supabase, user } = await getUser();
  const { data } = user ? await supabase.from("profiles").select("locale").eq("id", user.id).maybeSingle() : { data: null };
  const locale = await requestLocale(data?.locale);
  const d = t(locale).principles;
  return (
    <>
      <Header locale={locale} signedIn={Boolean(user)} />
      <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
        <section>
          <h1 className="font-display text-[1.75rem] font-bold">{d.title}</h1>
          <p className="mt-2 text-sub">{d.lead}</p>
        </section>
        <ol className="space-y-4">
          {PRINCIPLES.map((p, i) => {
            const c = p[locale];
            return (
              <li key={p.id} className="card space-y-2">
                <h2 className="text-lg font-bold">
                  {i + 1}. {c.title}
                </h2>
                <p className="leading-relaxed">{c.summary}</p>
                <ul className="space-y-1 text-sm text-sub">
                  {c.practice.map((x, j) => (
                    <li key={j} className="flex gap-2">
                      <span className="text-mute">•</span>
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-mute">
                  {d.basis}: ICF Core Competency {p.icf}
                </p>
              </li>
            );
          })}
        </ol>
      </main>
    </>
  );
}
