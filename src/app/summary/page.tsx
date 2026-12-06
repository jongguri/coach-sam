import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Loading } from "@/components/Loading";
import { ClientSummaryView } from "@/components/ClientSummaryView";
import { saveClientSummary } from "@/app/actions";
import { getUser } from "@/lib/supabase/server";
import { formatTime, t, type Dict } from "@/lib/i18n";
import { requestLocale } from "@/lib/locale";
import type { ClientSummary, Locale } from "@/lib/types";

type Props = { searchParams: Promise<{ edit?: string; saved?: string }> };

export default function SummaryPage(props: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <SummaryView {...props} />
    </Suspense>
  );
}

async function SummaryView({ searchParams }: Props) {
  const { edit, saved } = await searchParams;
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const [{ data }, { data: prof }] = await Promise.all([
    supabase.from("client_summaries").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(30),
    supabase.from("profiles").select("locale").eq("id", user.id).maybeSingle(),
  ]);
  const locale = await requestLocale(prof?.locale);
  const D = t(locale);
  const d = D.summary;
  const versions = (data ?? []) as ClientSummary[];
  const current = versions[0];

  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
        <section className="card space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold">{d.title}</h1>
              <p className="mt-1 text-sm text-sub">{d.lead}</p>
            </div>
            {current && !edit && (
              <Link href="/summary?edit=1" className="shrink-0 text-sm font-medium text-brand">
                {d.edit}
              </Link>
            )}
          </div>
          {saved && <p className="rounded-2xl bg-soft px-4 py-2 text-sm text-sub">{d.saved}</p>}
          {!current ? (
            <p className="text-sub">{d.empty}</p>
          ) : edit ? (
            <EditForm summary={current} d={D} />
          ) : (
            <>
              <p className="text-xs text-mute">
                {formatTime(current.created_at, locale)} · {current.source === "auto" ? d.byCoach : d.byUser}
              </p>
              <ClientSummaryView content={current.content} locale={locale} />
            </>
          )}
        </section>

        {versions.length > 0 && (
          <section className="card">
            <h2 className="text-lg font-bold">{d.history}</h2>
            <p className="mb-3 text-sm text-mute">{d.historyLead}</p>
            <ol className="space-y-4">
              {versions.map((v) => (
                <li key={v.id} className="border-l-2 border-line pl-4">
                  <p className="text-sm text-mute">
                    {formatTime(v.created_at, locale)} · {v.source === "auto" ? d.auto : d.byUser}
                    {v.session_id && (
                      <>
                        {" · "}
                        <Link href={`/session/${v.session_id}`} className="text-brand">
                          {d.viewSession}
                        </Link>
                      </>
                    )}
                  </p>
                  {v.changes.length > 0 ? (
                    <ul className="mt-1 space-y-0.5 text-sm">
                      {v.changes.map((c, i) => (
                        <li key={i}>• {c}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-sm text-sub">{d.noChange}</p>
                  )}
                  <details className="mt-1">
                    <summary className="cursor-pointer text-xs text-mute">{d.viewVersion}</summary>
                    <div className="mt-2 text-sm">
                      <ClientSummaryView content={v.content} locale={locale as Locale} />
                    </div>
                  </details>
                </li>
              ))}
            </ol>
          </section>
        )}
      </main>
    </>
  );
}

function EditForm({ summary, d: D }: { summary: ClientSummary; d: Dict }) {
  const c = summary.content;
  const d = D.summary;
  const field = (name: string, label: string, value: string, rows = 3, hint?: string) => (
    <div>
      <label className="mb-1 block text-sm font-medium text-sub">{label}</label>
      <textarea name={name} defaultValue={value} rows={rows} className="input" />
      {hint && <p className="mt-1 text-xs text-mute">{hint}</p>}
    </div>
  );
  return (
    <form action={saveClientSummary} className="space-y-3">
      {field("overview", d.overview, c.overview)}
      {field("business_snapshot", d.snapshot, c.business_snapshot)}
      {field("goals_now", d.goalsNow, c.goals_now.join("\n"), 3, d.perLine)}
      {field("key_challenges", d.challenges, c.key_challenges.join("\n"), 3, d.perLine)}
      {field("progress", d.progress, c.progress.join("\n"), 4, d.perLine)}
      {field("patterns", d.patterns, c.patterns.join("\n"), 3, d.perLine)}
      {field("next_focus", d.nextFocus, c.next_focus, 2)}
      {field("relationship", d.relationship, c.relationship, 2)}
      <div className="sticky bottom-0 -mx-6 flex gap-2 border-t border-line bg-white/95 px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur">
        <button className="btn-primary flex-1">{D.common.save}</button>
        <Link href="/summary" className="btn-ghost">
          {D.common.cancel}
        </Link>
      </div>
    </form>
  );
}
