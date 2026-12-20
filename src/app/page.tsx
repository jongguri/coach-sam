import { paypalConfigured, paypalEnv } from "@/lib/billing/paypal";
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
import { Sunrise } from "@/components/landing/Sunrise";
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
  if (!user)
    return (
      <Landing
        locale={await requestLocale()}
        fromYoutube={cameFromYoutube(await searchParams)}
        paymentsLive={paypalEnv() === "live" && paypalConfigured()}
      />
    );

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

  const status = active
    ? d.home.activeSession
    : daysSince === null
      ? d.home.firstTime
      : daysSince >= 7
        ? d.home.longGap(daysSince)
        : d.home.recent(daysSince);
  const u = ladder.ultimate!;
  const coach = findCoach(profile?.coach_id);
  const canCall = Boolean(coach) && voiceConfigured() && Boolean(coachVoice(coach, locale));
  const plan = isPlan(profile?.plan) ? profile.plan : null;
  const nums = [u.metric, u.current_value && d.common.current(u.current_value), u.target_value && d.common.target(u.target_value)].filter(Boolean).join(" · ");

  return (
    <>
      <Header locale={locale} wide />
      <main className="flex-1">
        {/* 첫 화면: 대표의 최종 목표와 코치, 지금 할 수 있는 다음 행동 하나 */}
        <section className="grain on-dark relative isolate overflow-hidden bg-wine text-paper">
          <Sunrise animate={false} className="pointer-events-none absolute inset-x-0 -bottom-24 -z-10 h-[85%] w-full opacity-60" />
          <div className="mx-auto grid w-full max-w-5xl gap-8 px-5 pt-9 pb-10 sm:px-8 sm:pt-12 sm:pb-14 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-12">
            <div className="min-w-0">
              <h1 className="font-display text-[1.65rem] leading-tight font-bold sm:text-[2rem]">{d.home.hello(name)}</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-paper/80">{status}</p>
              <div className="mt-8 border-t border-paper/20 pt-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[13px] font-medium text-brass">{d.ladder.ultimate}</p>
                  <Link href="/goals" className="inline-flex min-h-10 items-center text-[13px] text-paper/80 underline decoration-paper/35 underline-offset-4 hover:text-paper">
                    {d.ladder.editGoals}
                  </Link>
                </div>
                <p className="font-display mt-2 text-[1.6rem] leading-[1.25] font-bold text-balance sm:text-[2.1rem]">{u.title}</p>
                {(nums || u.deadline) && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-[13.5px]">
                    {nums && <span className="rounded-full border border-paper/25 px-3 py-1 text-paper/90">{nums}</span>}
                    {u.deadline && (
                      <span className="rounded-full bg-brass px-3 py-1 font-semibold text-ink">
                        {fmtDay(u.deadline, locale)} · {d.ladder.daysLeft(daysUntil(u.deadline))}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-[26px] bg-paper/[0.07] p-5 ring-1 ring-paper/15 backdrop-blur-sm sm:p-6">
              {coach ? (
                <>
                  <div className="flex items-center gap-4">
                    <Image src={coach.photo} alt="" width={112} height={112} className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-brass/70" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-medium text-brass">{d.home.coachKicker}</p>
                      <p className="font-display text-lg font-bold">{d.home.coachLine(coach.name[locale])}</p>
                    </div>
                    <Link href="/coach" className="shrink-0 text-[13px] text-paper/80 underline decoration-paper/35 underline-offset-4 hover:text-paper">
                      {d.home.coachPage}
                    </Link>
                  </div>
                  {plan && completed.length === 0 && (
                    <div className="mt-4 border-t border-paper/15 pt-4">
                      <p className="text-[12.5px] text-paper/75">{d.home.firstQuestion}</p>
                      <p className="font-display mt-1 text-[1.05rem] leading-snug font-semibold">“{plan.question}”</p>
                    </div>
                  )}
                  <div className="mt-5 space-y-2.5">
                    {!linked && (
                      <TelegramConnect linked={false} username={null} configured={telegramConfigured()} locale={locale} tone="dark" />
                    )}
                    {canCall && (
                      <Link href="/call" className={linked ? "btn-light w-full" : "btn-outline-light w-full"}>
                        {d.call.start}
                      </Link>
                    )}
                    {linked && !canCall && <p className="text-[13.5px] leading-relaxed text-paper/80">{d.telegram.linked(profile?.telegram_username ?? "")}</p>}
                  </div>
                </>
              ) : (
                <>
                  <p className="font-display text-lg font-bold">{d.home.pickCoach}</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-paper/80">{d.home.pickCoachLead}</p>
                  <Link href="/coach" className="btn-light mt-5 w-full">{d.home.pickCoachCta}</Link>
                </>
              )}
            </div>
          </div>
        </section>

        <div className="mx-auto grid w-full max-w-5xl gap-5 px-5 py-8 sm:px-8 lg:grid-cols-[1.35fr_1fr] lg:items-start lg:gap-6 lg:py-10">
          <div className="min-w-0 space-y-5">
            <GoalLadderCard ladder={ladder} locale={locale} hideUltimate />

            <section className="card">
              <SectionHead title={d.home.actionsTitle} lead={d.home.actionsLead} />
              <ActionList items={openActions} emptyText={d.home.actionsEmpty} locale={locale} />
              {recentDone.length > 0 && (
                <details className="mt-3">
                  <summary className="cursor-pointer py-1 text-sm text-sub hover:text-ink">{d.home.actionsDone}</summary>
                  <ActionList items={recentDone} emptyText="" locale={locale} />
                </details>
              )}
            </section>

            <section className="card">
              <SectionHead title={d.home.milestonesTitle} lead={d.home.milestonesLead} />
              <GoalList goals={milestones} locale={locale} />
            </section>
          </div>

          <div className="min-w-0 space-y-5">
            {!hasBusiness && (
              <Link href="/settings" className="card group block border-brand/30 transition-colors hover:border-brand">
                <h2 className="text-lg font-bold">{d.home.bizNudgeTitle}</h2>
                <p className="mt-1 text-sm leading-relaxed text-sub">{d.home.bizNudge}</p>
                <span aria-hidden className="mt-3 inline-block text-brand transition-transform group-hover:translate-x-1">→</span>
              </Link>
            )}

            <section className="card space-y-3">
              <div className="flex items-start justify-between gap-3">
                <SectionHead
                  title={d.home.summaryTitle}
                  lead={summary ? d.home.summaryUpdated(formatTime(summary.created_at, locale)) : d.home.summaryAuto}
                />
                <Link href="/summary" className="link shrink-0 text-sm">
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
                <p className="text-sm leading-relaxed text-sub">{d.home.summaryEmpty}</p>
              )}
            </section>

            <section className="card">
              <SectionHead title={d.home.sessionsTitle} />
              {sessions.length === 0 ? (
                <p className="text-sm text-sub">{d.home.sessionsEmpty}</p>
              ) : (
                <ul className="-mx-2 divide-y divide-line">
                  {sessions.map((s) => (
                    <li key={s.id}>
                      <Link href={`/session/${s.id}`} className="block rounded-xl px-2 py-3 transition-colors hover:bg-soft">
                        <p className="text-[13px] text-mute">
                          {formatDay(s.started_at, locale)}
                          {s.status === "active" && d.home.inProgress}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[15px]">{s.summary ?? (s.status === "active" ? d.home.summaryPending : d.home.noSummary)}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </main>
    </>
  );
}

function SectionHead({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="mb-3">
      <h2 className="text-lg font-bold">{title}</h2>
      {lead && <p className="mt-0.5 text-sm leading-relaxed text-sub">{lead}</p>}
    </div>
  );
}

function fmtDay(iso: string, locale: Locale) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(locale === "en" ? "en-US" : "ko-KR", { year: "numeric", month: "short", day: "numeric" });
}

/** 한국 시간 기준 오늘부터 남은 날 */
function daysUntil(date: string) {
  const [y, m, dd] = date.split("-").map(Number);
  const now = new Date(Date.now() + 9 * 3600 * 1000);
  return Math.round((Date.UTC(y, m - 1, dd) - Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())) / 86400000);
}

