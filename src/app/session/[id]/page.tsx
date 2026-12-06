import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { Header } from "@/components/Header";
import { COACH_STYLES, isCoachStyle } from "@/lib/coach/styles";
import type { ActionItem, ChatMessage, CoachingSession } from "@/lib/types";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ done?: string }>;
};

export default function SessionPage(props: Props) {
  return (
    <div className="flex h-dvh flex-col">
      <Header />
      <Suspense fallback={<Loading />}>
        <SessionView {...props} />
      </Suspense>
    </div>
  );
}

async function SessionView({ params, searchParams }: Props) {
  const { id } = await params;
  const { done } = await searchParams;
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
  const { data: actionData } = await supabase.from("action_items").select("*").eq("session_id", id).order("created_at");
  const actions = (actionData ?? []) as ActionItem[];

  return (
    <div className="flex-1 overflow-y-auto">
      <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
        {active && (
          <div className="card border-2 border-brand/30">
            <p className="text-lg font-bold">텔레그램에서 진행 중인 세션이에요</p>
            <p className="mt-1 text-sm text-sub">코칭은 메신저에서 이어가요. 텔레그램에서 /end 를 보내면 요약과 액션이 저장되고 코칭 요약이 자동으로 업데이트돼요.</p>
          </div>
        )}
        {done && (
          <div className="card border-2 border-brand/30 text-center">
            <p className="text-3xl">🌱</p>
            <p className="mt-2 text-lg font-bold">오늘 세션 수고 많으셨어요.</p>
            <p className="mt-1 text-sub">다음 세션에서 해보신 이야기를 들려주세요.</p>
          </div>
        )}
        <section className="card">
          <p className="text-sm text-mute">
            {new Date(session.started_at).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric", weekday: "short" })}
            {" · "}
            {COACH_STYLES[style].emoji} {COACH_STYLES[style].label}
          </p>
          <h1 className="mt-2 text-xl font-bold">세션 요약</h1>
          <p className="mt-2 leading-relaxed text-sub">{session.summary ?? (active ? "세션이 끝나면 요약이 만들어져요." : "요약 없음")}</p>
          {session.insights && session.insights.length > 0 && (
            <>
              <h2 className="mt-5 font-bold">알아차린 것</h2>
              <ul className="mt-2 space-y-1 text-sub">
                {session.insights.map((s, i) => (
                  <li key={i}>💡 {s}</li>
                ))}
              </ul>
            </>
          )}
          {actions.length > 0 && (
            <>
              <h2 className="mt-5 font-bold">내가 정한 액션</h2>
              <ul className="mt-2 space-y-1 text-sub">
                {actions.map((a) => (
                  <li key={a.id}>
                    {a.status === "done" ? "✅" : a.status === "dropped" ? "➖" : "⬜"} {a.title}
                    {a.due_date ? ` (기한 ${a.due_date})` : ""}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
        <details className="card" open={active}>
          <summary className="cursor-pointer font-bold">대화 전체 보기</summary>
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
          홈으로
        </Link>
      </main>
    </div>
  );
}
