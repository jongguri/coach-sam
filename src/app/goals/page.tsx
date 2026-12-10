import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { SubmitButton } from "@/components/SubmitButton";
import { GoalWizard } from "@/components/GoalWizard";
import { getUser } from "@/lib/supabase/server";
import { saveGoalLadder } from "@/app/actions";
import { t } from "@/lib/i18n";
import { requestLocale } from "@/lib/locale";
import { loadGoalLadder } from "@/lib/goals";
import { weekLabel } from "@/lib/week";
import { decodePendingGoal, PENDING_GOAL_COOKIE } from "@/lib/pending-goal";
import type { Goal, Profile } from "@/lib/types";

type SP = Promise<{ welcome?: string }>;

export default function GoalsPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<Loading />}>
      <Goals searchParams={searchParams} />
    </Suspense>
  );
}

async function Goals({ searchParams }: { searchParams: SP }) {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const [{ welcome }, { data: profile }, ladder, { data: existing }, jar] = await Promise.all([
    searchParams,
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    loadGoalLadder(supabase, user.id),
    supabase.from("goals").select("*").eq("user_id", user.id).eq("status", "active").order("created_at").limit(1).maybeSingle(),
    cookies(),
  ]);
  const p = profile as Profile | null;
  const locale = await requestLocale(p?.locale);
  const d = t(locale);
  const g = d.goals;
  const first = Boolean(welcome) || !ladder.ultimate;
  // 아직 최종 목표가 없으면, 이전에 만든 목표가 있을 때 그것으로 미리 채워둬요.
  const u = ladder.ultimate ?? (existing as Goal | null);
  const w = ladder.thisWeek;
  // 소개 페이지 첫 화면에서 적은 목표가 있으면 최종 목표 칸에 미리 채워요.
  const pendingGoal = u ? "" : decodePendingGoal(jar.get(PENDING_GOAL_COOKIE)?.value);

  // 처음 설정할 때는 한 화면에 질문 하나씩 넘어가는 단계형 화면으로 받아요.
  if (first) {
    return (
      <GoalWizard
        locale={locale}
        g={g}
        savingLabel={d.common.saving}
        weekLabel={weekLabel(ladder.currentWeek, locale)}
        fromGoalId={!ladder.ultimate && u ? u.id : undefined}
        initial={{
          display_name: p?.display_name ?? "",
          business_name: p?.business_name ?? "",
          industry: p?.industry ?? "",
          ultimate_title: u?.title ?? pendingGoal,
          ultimate_metric: u?.metric ?? "",
          ultimate_current: u?.current_value ?? "",
          ultimate_target: u?.target_value ?? "",
          ultimate_deadline: u?.deadline ?? "",
          week_title: w?.title ?? "",
          week_target: w?.target_value ?? "",
        }}
      />
    );
  }

  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-3xl px-5 py-8">
        <form action={saveGoalLadder} className="space-y-5">
          <section>
            <h1 className="font-display text-[1.75rem] font-bold">{g.pageTitle}</h1>
            <p className="mt-2 text-sub">{g.welcomeLead}</p>
          </section>


          <section className="card space-y-3">
            <h2 className="text-lg font-bold">🏁 {g.ultimateTitle}</h2>
            <p className="text-sm text-sub">{g.ultimateHint}</p>
            <input name="ultimate_title" required defaultValue={u?.title ?? pendingGoal} className="input" placeholder={g.ultimatePh} />
            <div className="grid gap-2 sm:grid-cols-2">
              <input name="ultimate_metric" defaultValue={u?.metric ?? ""} className="input" placeholder={`${g.metric} · ${g.metricPh}`} />
              <input name="ultimate_deadline" type="date" defaultValue={u?.deadline ?? ""} className="input" aria-label={g.deadline} />
              <input name="ultimate_current" defaultValue={u?.current_value ?? ""} className="input" placeholder={g.currentPh} />
              <input name="ultimate_target" defaultValue={u?.target_value ?? ""} className="input" placeholder={g.targetPh} />
            </div>
          </section>

          <section className="card space-y-3">
            <h2 className="text-lg font-bold">🎯 {g.weekTitle} · {weekLabel(ladder.currentWeek, locale)}</h2>
            <p className="text-sm text-sub">{g.weekHint}</p>
            <input name="week_title" defaultValue={w?.title ?? ""} className="input" placeholder={g.weekPh} />
            <input name="week_target" defaultValue={w?.target_value ?? ""} className="input" placeholder={g.weekTargetPh} />
          </section>

          <p className="text-sm text-mute">{g.tip}</p>
          <div className="sticky bottom-0 z-10 -mx-5 border-t border-line bg-paper/95 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur">
            <SubmitButton label={g.submit} pending={d.common.saving} />
          </div>
        </form>
      </main>
    </>
  );
}
