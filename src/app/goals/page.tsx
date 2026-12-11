import Link from "next/link";
import { Suspense, type ReactNode } from "react";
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
        hasGoal={Boolean(ladder.ultimate)}
        initial={{
          // 가입 때 이메일 앞부분이 이름으로 들어가 있으면 비워서 직접 적게 해요.
          display_name: p?.display_name && p.display_name !== user.email?.split("@")[0] ? p.display_name : "",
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
          <Link href="/" className="-ml-1 inline-flex items-center gap-1 text-sm text-sub hover:text-ink">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {g.wizard.home}
          </Link>
          <section>
            <h1 className="font-display text-[1.75rem] font-bold">{g.pageTitle}</h1>
            <p className="mt-2 text-sub">{g.welcomeLead}</p>
          </section>


          <section className="card space-y-4">
            <div>
              <h2 className="text-lg font-bold">{g.ultimateTitle}</h2>
              <p className="mt-1 text-sm text-sub">{g.ultimateHint}</p>
            </div>
            <Field label={g.ultimateTitle}>
              <input name="ultimate_title" required defaultValue={u?.title ?? pendingGoal} className="input" placeholder={g.ultimatePh} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={g.metric}>
                <input name="ultimate_metric" defaultValue={u?.metric ?? ""} className="input" placeholder={g.metricPh} />
              </Field>
              <Field label={g.deadline}>
                <input name="ultimate_deadline" type="date" defaultValue={u?.deadline ?? ""} className="input" />
              </Field>
              <Field label={g.currentLabel}>
                <input name="ultimate_current" defaultValue={u?.current_value ?? ""} className="input" placeholder={g.currentPh} />
              </Field>
              <Field label={g.targetLabel}>
                <input name="ultimate_target" defaultValue={u?.target_value ?? ""} className="input" placeholder={g.targetPh} />
              </Field>
            </div>
          </section>

          <section className="card space-y-4">
            <div>
              <p className="text-xs tracking-[0.14em] text-brand">{weekLabel(ladder.currentWeek, locale)}</p>
              <h2 className="mt-1 text-lg font-bold">{g.weekTitle}</h2>
              <p className="mt-1 text-sm text-sub">{g.weekHint}</p>
            </div>
            <Field label={g.weekTitle}>
              <input name="week_title" defaultValue={w?.title ?? ""} className="input" placeholder={g.weekPh} />
            </Field>
            <Field label={g.weekTargetLabel}>
              <input name="week_target" defaultValue={w?.target_value ?? ""} className="input" placeholder={g.weekTargetPh} />
            </Field>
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

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-sub">{label}</span>
      {children}
    </label>
  );
}
