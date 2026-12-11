import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { Header } from "@/components/Header";
import { isCoachStyle } from "@/lib/coach/styles";
import { t } from "@/lib/i18n";
import { requestLocale } from "@/lib/locale";
import type { ActionItem, ChatMessage, CoachingSession } from "@/lib/types";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string>>;
};

export default function SessionPage(props: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <SessionView {...props} />
    </Suspense>
  );
}

async function SessionView({ params, searchParams }: Props) {
  const { id } = await params;
  await searchParams;
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");

  const { data: session } = await supabase
    .from("coaching_sessions")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle<CoachingSession>();
  if (!session) notFound();

  const { data: msgData } = await supabase
    .from("messages")
    .select("id, role, content, created_at")
    .eq("session_id", id)
    .order("created_at");
  const messages = (msgData ?? []) as ChatMessage[];
  const style = isCoachStyle(session.coach_style) ? session.coach_style : "balanced";

  const active = session.status === "active";
  const [{ data: actionData }, { data: prof }] = await Promise.all([
    supabase.from("action_items").select("*").eq("session_id", id).order("created_at"),
    supabase.from("profiles").select("locale").eq("id", user.id).maybeSingle(),
  ]);
  const actions = (actionData ?? []) as ActionItem[];
  const locale = await requestLocale(prof?.locale);
  const D = t(locale);
  const d = D.session;

  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
        {active && (
          <div className="card border-2 border-brand/30">
            <p className="text-lg font-bold">{d.activeTitle}</p>
            <p className="mt-1 text-sm text-sub">{d.activeLead}</p>
          </div>
        )}
        <section className="card">
          <p className="text-sm text-mute">
            {new Date(session.started_at).toLocaleDateString(D.time.locale, { timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric", weekday: "short" })}
            {" · "}
            {D.styles[style].label}
          </p>
          <h1 className="mt-2 text-xl font-bold">{d.summary}</h1>
          <p className="mt-2 leading-relaxed text-sub">{session.summary ?? (active ? d.summaryPlaceholder : D.home.noSummary)}</p>
          {session.insights && session.insights.length > 0 && (
            <>
              <h2 className="mt-5 font-bold">{d.insights}</h2>
              <ul className="mt-2 space-y-1 text-sub">
                {session.insights.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </>
          )}
          {actions.length > 0 && (
            <>
              <h2 className="mt-5 font-bold">{d.actions}</h2>
              <ul className="mt-2 space-y-1 text-sub">
                {actions.map((a) => (
                  <li key={a.id}>
                    <span className={a.status === "done" ? "text-wine" : "text-mute"}>{a.status === "done" ? "✓" : a.status === "dropped" ? "–" : "○"}</span> {a.title}
                    {a.due_date ? ` (${D.common.deadline(a.due_date)})` : ""}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
        <details className="card" open={active}>
          <summary className="cursor-pointer font-bold">{d.transcript}</summary>
          <div className="mt-4 space-y-3">
            {messages.map((m) => (
              <div key={m.id} className={m.role === "user" ? "text-right" : ""}>
                <span
                  className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-left ${
                    m.role === "user" ? "bg-brand text-white" : "bg-soft"
                  }`}
                >
                  {m.content}
                </span>
              </div>
            ))}
          </div>
        </details>
        <Link href="/" className="btn-ghost w-full">
          {d.back}
        </Link>
      </main>
    </>
  );
}
