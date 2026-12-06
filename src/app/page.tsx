import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { Header } from "@/components/Header";
import { StartSessionCard } from "@/components/StartSessionCard";
import { ActionList } from "@/components/ActionList";
import { GoalList } from "@/components/GoalList";
import { COACH_STYLES, isCoachStyle } from "@/lib/coach/styles";
import type { ActionItem, CoachingSession, Goal, Profile } from "@/lib/types";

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

  const [profileRes, goalsRes, sessionsRes, actionsRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("goals").select("*").eq("user_id", user.id).eq("status", "active").order("created_at"),
    supabase.from("coaching_sessions").select("*").eq("user_id", user.id).order("started_at", { ascending: false }).limit(10),
    supabase.from("action_items").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(30),
  ]);
  const profile = profileRes.data as Profile | null;
  const goals = (goalsRes.data ?? []) as Goal[];
  const sessions = (sessionsRes.data ?? []) as CoachingSession[];
  const actions = (actionsRes.data ?? []) as ActionItem[];
  const openActions = actions.filter((a) => a.status === "open");
  const recentDone = actions.filter((a) => a.status !== "open").slice(0, 5);
  const active = sessions.find((s) => s.status === "active");
  const completed = sessions.filter((s) => s.status === "completed");
  const style = profile && isCoachStyle(profile.coach_style) ? profile.coach_style : "balanced";
  const name = profile?.display_name ?? "고객";
  const lastDate = completed[0] ? new Date(completed[0].started_at) : null;
  const daysSince = lastDate ? daysAgo(lastDate) : null;

  return (
    <>
      <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
        <section>
          <h1 className="text-2xl font-bold">{name}님, 안녕하세요 👋</h1>
          <p className="mt-1 text-sub">
            {daysSince === null
              ? "Coach Sam과의 첫 대화를 기다리고 있어요."
              : daysSince >= 7
                ? `마지막 세션 후 ${daysSince}일이 지났어요. 이번 주 세션을 해볼까요?`
                : `마지막 세션은 ${daysSince === 0 ? "오늘" : `${daysSince}일 전`}이었어요.`}
          </p>
        </section>

        <StartSessionCard defaultStyle={style} goals={goals} hasActive={Boolean(active)} isFirst={completed.length === 0} />

        <section className="card">
          <h2 className="text-lg font-bold">이번 주 나의 액션</h2>
          <p className="mb-2 text-sm text-mute">지난 세션에서 내가 스스로 정한 약속이에요.</p>
          <ActionList items={openActions} emptyText="아직 정한 액션이 없어요. 세션 마지막에 함께 정해봐요." />
          {recentDone.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-sm text-mute">최근 완료/내려놓은 액션</summary>
              <ActionList items={recentDone} emptyText="" />
            </details>
          )}
        </section>

        <section className="card">
          <h2 className="mb-3 text-lg font-bold">나의 목표</h2>
          <GoalList goals={goals} />
        </section>

        <section className="card">
          <h2 className="mb-3 text-lg font-bold">지난 세션</h2>
          {completed.length === 0 ? (
            <p className="text-sm text-mute">완료된 세션이 아직 없어요.</p>
          ) : (
            <ul className="divide-y divide-line">
              {completed.map((s) => (
                <li key={s.id}>
                  <Link href={`/session/${s.id}`} className="block py-3 hover:opacity-80">
                    <p className="text-sm text-mute">
                      {new Date(s.started_at).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "short" })}
                      {" · "}
                      {COACH_STYLES[isCoachStyle(s.coach_style) ? s.coach_style : "balanced"].label}
                    </p>
                    <p className="mt-1 line-clamp-2">{s.summary ?? "요약 없음"}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
