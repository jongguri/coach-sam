import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { getUser } from "@/lib/supabase/server";
import { Header } from "@/components/Header";
import { ActionList } from "@/components/ActionList";
import { GoalList } from "@/components/GoalList";
import { GoalLadderCard } from "@/components/GoalLadderCard";
import { TelegramConnect } from "@/components/TelegramConnect";
import { ClientSummaryView } from "@/components/ClientSummaryView";
import { formatDay, formatTime, t } from "@/lib/i18n";
import { requestLocale } from "@/lib/locale";
import { loadGoalLadder } from "@/lib/goals";
import { telegramConfigured } from "@/lib/telegram/api";
import { Landing } from "@/components/landing/Landing";
import { voiceConfigured } from "@/lib/voice/config";
import type { ActionItem, ClientSummary, CoachingSession, Goal, Locale, Profile } from "@/lib/types";
import Image from "next/image";
import { coachVoice, findCoach } from "@/lib/coaches";
import { isPlan } from "@/lib/plans";

function daysAgo(d: Date) {
  return Math.floor((new Date().getTime() - d.getTime()) / 86400000);
}

type SP = Promise<Record<string, string | string[] | undefined>>;

export default function Home({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<Loading />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

/** 유튜브 설명란 링크(?utm_source=youtube 또는 ?from=youtube)로 들어온 방문자인지 */
function cameFromYoutube(sp: Record<string, string | string[] | undefined>) {
  return [sp.utm_source, sp.from, sp.ref]
    .flat()
    .some((v) => typeof v === "string" && /^(yt|youtube)([_-].*)?$|youtube\.com$/i.test(v.trim()));
}

async function Dashboard({ searchParams }: { searchParams: SP }) {
  const { supabase, user } = await getUser();
  // 로그인하지 않은 방문자에게는 공개 소개 페이지를 보여줘요.
  if (!user) return <Landing locale={await requestLocale()} fromYoutube={cameFromYoutube(await searchParams)} />;

  const [profileRes, goalsRes, sessionsRes, actionsRes, summaryRes, ladder] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("goals").select("*").eq("user_id", user.id).eq("status", "active").eq("level", "milestone").order("created_at"),
    supabase.from("coaching_sessions").select("*").eq("user_id", user.id).order("started_at", { ascending: false }).limit(10),
    supabase.from("action_items").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(30),
    supabase.from("client_summaries").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    loadGoalLadder(supabase, user.id),
  ]);
  // 목표 중심 코칭: 최종 사업 목표가 없으면 첫 설정부터
  if (!ladder.ultimate) redirect("/goals?welcome=1");

  const profile = profileRes.data as Profile | null;
  const locale = await requestLocale(profile?.locale);
  const d = t(locale);
  const milestones = (goalsRes.data ?? []) as Goal[];
  const sessions = (sessionsRes.data ?? []) as CoachingSession[];
  const actions = (actionsRes.data ?? []) as ActionItem[];
  const summary = summaryRes.data as ClientSummary | null;
  const openActions = actions.filter((a) => a.status === "open");
  const recentDone = actions.filter((a) => a.status !== "open").slice(0, 5);
  // "텔레그램에서 진행 중" 안내는 텔레그램 세션에만 띄워요(끝나지 않은 음성 콜 세션은 다음 통화 때 정리돼요).
  const active = sessions.find((s) => s.status === "active" && s.channel !== "video");
  const completed = sessions.filter((s) => s.status === "completed");
  const name = profile?.display_name ?? (locale === "en" ? "there" : "대표");
  const hasBusiness = Boolean(profile?.business_name || profile?.monthly_revenue || profile?.biggest_challenge);
  const linked = Boolean(profile?.telegram_chat_id);
  const lastDate = completed[0] ? new Date(completed[0].started_at) : null;
  const daysSince = lastDate ? daysAgo(lastDate) : null;

  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
        <section>
          <h1 className="font-display text-[1.75rem] font-bold">{d.home.hello(name)}</h1>
          <p className="mt-1 text-sub">
            {active
              ? d.home.activeSession
              : daysSince === null
                ? d.home.firstTime
                : daysSince >= 7
                  ? d.home.longGap(daysSince)
                  : d.home.recent(daysSince)}
          </p>
        </section>

        <CoachPanel profile={profile} locale={locale} />

        {!linked && (
          <section className="card space-y-3 border-2 border-brand/30">
            <h2 className="text-lg font-bold">{d.home.connectTitle}</h2>
            <p className="text-sm text-sub">{d.home.connectLead}</p>
            <TelegramConnect linked={false} username={null} configured={telegramConfigured()} locale={locale} />
          </section>
        )}

        <GoalLadderCard ladder={ladder} locale={locale} />

        <section className="card">
          <h2 className="text-lg font-bold">{d.home.actionsTitle}</h2>
          <p className="mb-2 text-sm text-mute">{d.home.actionsLead}</p>
          <ActionList items={openActions} emptyText={d.home.actionsEmpty} locale={locale} />
          {recentDone.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-sm text-mute">{d.home.actionsDone}</summary>
              <ActionList items={recentDone} emptyText="" locale={locale} />
            </details>
          )}
        </section>

        {!hasBusiness && (
          <Link href="/settings" className="card block hover:opacity-90">
            <h2 className="text-lg font-bold">{d.home.bizNudgeTitle}</h2>
            <p className="mt-1 text-sm text-sub">{d.home.bizNudge}</p>
          </Link>
        )}

        <section className="card space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{d.home.summaryTitle}</h2>
              <p className="text-sm text-mute">
                {summary ? d.home.summaryUpdated(formatTime(summary.created_at, locale)) : d.home.summaryAuto}
              </p>
            </div>
            <Link href="/summary" className="shrink-0 text-sm font-medium text-brand">
              {summary ? d.home.summaryMore : d.home.summaryDetail}
            </Link>
          </div>
          {summary ? (
            <>
              <ClientSummaryView content={summary.content} compact locale={locale} />
              {summary.changes.length > 0 && (
                <div className="rounded-2xl bg-soft px-4 py-3 text-sm">
                  <p className="font-semibold text-sub">{d.home.recentChanges}</p>
                  <ul className="mt-1 space-y-0.5 text-sub">
                    {summary.changes.slice(0, 4).map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-sub">{d.home.summaryEmpty}</p>
          )}
        </section>

        <section className="card">
          <h2 className="text-lg font-bold">{d.home.milestonesTitle}</h2>
          <p className="mb-3 text-sm text-mute">{d.home.milestonesLead}</p>
          <GoalList goals={milestones} locale={locale} />
        </section>

        <section className="card">
          <h2 className="mb-3 text-lg font-bold">{d.home.sessionsTitle}</h2>
          {sessions.length === 0 ? (
            <p className="text-sm text-mute">{d.home.sessionsEmpty}</p>
          ) : (
            <ul className="divide-y divide-line">
              {sessions.map((s) => (
                <li key={s.id}>
                  <Link href={`/session/${s.id}`} className="block py-3 hover:opacity-80">
                    <p className="text-sm text-mute">
                      {formatDay(s.started_at, locale)}
                      {s.status === "active" && d.home.inProgress}
                    </p>
                    <p className="mt-1 line-clamp-2">{s.summary ?? (s.status === "active" ? d.home.summaryPending : d.home.noSummary)}</p>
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

/** 대시보드 맨 위: 고른 코치(AI 분신)와 바로 할 수 있는 다음 행동. 코치를 아직 안 골랐으면 고르게 해요. */
function CoachPanel({ profile, locale }: { profile: Profile | null; locale: Locale }) {
  const d = t(locale);
  const coach = findCoach(profile?.coach_id);
  if (!coach) {
    return (
      <section className="card flex flex-col gap-4 border-brand/30 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold">{d.home.pickCoach}</h2>
          <p className="mt-1 text-sm text-sub">{d.home.pickCoachLead}</p>
        </div>
        <Link href="/coach" className="btn-primary shrink-0">{d.home.pickCoachCta}</Link>
      </section>
    );
  }
  const name = coach.name[locale];
  const canCall = voiceConfigured() && Boolean(coachVoice(coach, locale));
  const plan = isPlan(profile?.plan) ? profile.plan : null;
  return (
    <section className="card space-y-5">
      <div className="flex items-center gap-4">
        <Image src={coach.photo} alt="" width={112} height={112} className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-brass/60" />
        <div className="min-w-0 flex-1">
          <p className="eyebrow">{d.home.coachKicker}</p>
          <p className="font-display mt-1 text-lg font-bold">{d.home.coachLine(name)}</p>
        </div>
        <Link href="/coach" className="link shrink-0 text-sm">{d.home.coachPage}</Link>
      </div>
      {plan && (
        <div className="rounded-2xl bg-soft px-4 py-3.5">
          <p className="text-[13px] font-medium text-sub">{d.home.firstQuestion}</p>
          <p className="font-display mt-1 text-[1.05rem] leading-snug font-semibold">{plan.question}</p>
        </div>
      )}
      {canCall && (
        <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold">{d.call.dashTitle}</h2>
            <p className="mt-0.5 text-sm text-sub">{d.call.dashLead}</p>
          </div>
          <Link href="/call" className="btn-primary shrink-0">{d.call.start}</Link>
        </div>
      )}
    </section>
  );
}
