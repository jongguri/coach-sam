import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { getUser } from "@/lib/supabase/server";
import { Header } from "@/components/Header";
import { ActionList } from "@/components/ActionList";
import { GoalList } from "@/components/GoalList";
import { TelegramConnect } from "@/components/TelegramConnect";
import { ClientSummaryView, formatKst } from "@/components/ClientSummaryView";
import { COACH_STYLES, isCoachStyle } from "@/lib/coach/styles";
import { telegramConfigured } from "@/lib/telegram/api";
import type { ActionItem, ClientSummary, CoachingSession, Goal, Profile } from "@/lib/types";

function daysAgo(d: Date) {
  return Math.floor((new Date().getTime() - d.getTime()) / 86400000);
}

export default function Home() {
  return (
    <>
      <Header />
      <Suspense fallback={<Loading />}>
        <Dashboard />
      </Suspense>
    </>
  );
}

async function Dashboard() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");

  const [profileRes, goalsRes, sessionsRes, actionsRes, summaryRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("goals").select("*").eq("user_id", user.id).eq("status", "active").order("created_at"),
    supabase.from("coaching_sessions").select("*").eq("user_id", user.id).order("started_at", { ascending: false }).limit(10),
    supabase.from("action_items").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(30),
    supabase.from("client_summaries").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const profile = profileRes.data as Profile | null;
  const goals = (goalsRes.data ?? []) as Goal[];
  const sessions = (sessionsRes.data ?? []) as CoachingSession[];
  const actions = (actionsRes.data ?? []) as ActionItem[];
  const summary = summaryRes.data as ClientSummary | null;
  const openActions = actions.filter((a) => a.status === "open");
  const recentDone = actions.filter((a) => a.status !== "open").slice(0, 5);
  const active = sessions.find((s) => s.status === "active");
  const completed = sessions.filter((s) => s.status === "completed");
  const name = profile?.display_name ?? "대표";
  const hasBusiness = Boolean(profile?.industry || profile?.business_name || profile?.monthly_revenue);
  const linked = Boolean(profile?.telegram_chat_id);
  const lastDate = completed[0] ? new Date(completed[0].started_at) : null;
  const daysSince = lastDate ? daysAgo(lastDate) : null;

  return (
    <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
      <section>
        <h1 className="text-2xl font-bold">{name}님, 안녕하세요 👋</h1>
        <p className="mt-1 text-sub">
          {active
            ? "텔레그램에서 코칭 세션이 진행 중이에요."
            : daysSince === null
              ? "Coach Sam이 대표님 사업의 성장을 함께 고민할게요."
              : daysSince >= 7
                ? `마지막 세션 후 ${daysSince}일이 지났어요. 텔레그램에서 이번 주 코칭을 해볼까요?`
                : `마지막 세션은 ${daysSince === 0 ? "오늘" : `${daysSince}일 전`}이었어요.`}
        </p>
      </section>

      {!linked && (
        <section className="card space-y-3 border-2 border-brand/30">
          <h2 className="text-lg font-bold">코칭은 텔레그램에서 해요</h2>
          <p className="text-sm text-sub">한 번 연결하면 메신저로 언제든 코칭받고, 매주 코칭 알림도 받아요. 웹에서는 코칭 요약과 기록을 확인해요.</p>
          <TelegramConnect linked={false} username={null} configured={telegramConfigured()} />
        </section>
      )}

      {!hasBusiness && (
        <Link href="/settings" className="card block hover:opacity-90">
          <h2 className="text-lg font-bold">내 사업을 알려주세요 ✍️</h2>
          <p className="mt-1 text-sm text-sub">업종, 월 매출, 가장 큰 고민을 적어두면 코치가 첫 세션부터 핵심을 물어봐요.</p>
        </Link>
      )}

      <section className="card space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">코칭 요약</h2>
            <p className="text-sm text-mute">
              {summary ? `${formatKst(summary.created_at)} 업데이트 · 세션마다 Coach Sam이 자동으로 고쳐요` : "세션마다 Coach Sam이 자동으로 업데이트해요"}
            </p>
          </div>
          <Link href="/summary" className="shrink-0 text-sm font-medium text-brand">
            {summary ? "전체·이력 보기" : "자세히"}
          </Link>
        </div>
        {summary ? (
          <>
            <ClientSummaryView content={summary.content} compact />
            {summary.changes.length > 0 && (
              <div className="rounded-2xl bg-soft px-4 py-3 text-sm">
                <p className="font-semibold text-sub">최근 바뀐 점</p>
                <ul className="mt-1 space-y-0.5 text-sub">
                  {summary.changes.slice(0, 4).map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-sub">첫 세션이 끝나면 대표님의 사업, 목표, 핵심 문제, 진전이 여기에 정리돼요.</p>
        )}
      </section>

      <section className="card">
        <h2 className="text-lg font-bold">이번 주 실행할 액션</h2>
        <p className="mb-2 text-sm text-mute">세션에서 대표님이 스스로 정한 약속이에요. 텔레그램에서는 /actions 로 볼 수 있어요.</p>
        <ActionList items={openActions} emptyText="아직 정한 액션이 없어요. 세션 마지막에 함께 정해봐요." />
        {recentDone.length > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer text-sm text-mute">최근 완료/내려놓은 액션</summary>
            <ActionList items={recentDone} emptyText="" />
          </details>
        )}
      </section>

      <section className="card">
        <h2 className="text-lg font-bold">사업 목표</h2>
        <p className="mb-3 text-sm text-mute">코칭에서 목표가 바뀌면 Coach Sam이 자동으로 반영해요. 직접 추가해도 돼요.</p>
        <GoalList goals={goals} />
      </section>

      <section className="card">
        <h2 className="mb-3 text-lg font-bold">세션 기록</h2>
        {sessions.length === 0 ? (
          <p className="text-sm text-mute">아직 세션이 없어요.</p>
        ) : (
          <ul className="divide-y divide-line">
            {sessions.map((s) => (
              <li key={s.id}>
                <Link href={`/session/${s.id}`} className="block py-3 hover:opacity-80">
                  <p className="text-sm text-mute">
                    {new Date(s.started_at).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "short" })}
                    {" · "}
                    {COACH_STYLES[isCoachStyle(s.coach_style) ? s.coach_style : "balanced"].label}
                    {s.status === "active" && " · 진행 중"}
                  </p>
                  <p className="mt-1 line-clamp-2">{s.summary ?? (s.status === "active" ? "세션이 끝나면 요약이 만들어져요." : "요약 없음")}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
