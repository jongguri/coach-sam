import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { Sunrise } from "@/components/landing/Sunrise";
import { getUser } from "@/lib/supabase/server";
import { loadGoalLadder } from "@/lib/goals";
import { requestLocale } from "@/lib/locale";
import { isPlan, readPlanSet } from "@/lib/plans";
import { to } from "@/lib/i18n-onboard";
import type { Profile } from "@/lib/types";
import { PlanPicker } from "./PlanPicker";

export default function PlanPage() {
  return (
    <Suspense fallback={<Loading />}>
      <PlanScreen />
    </Suspense>
  );
}

async function PlanScreen() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const [{ data }, ladder] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    loadGoalLadder(supabase, user.id),
  ]);
  if (!ladder.ultimate) redirect("/goals");
  const profile = data as Profile | null;
  const locale = await requestLocale(profile?.locale);
  const d = to(locale).plan;
  const saved = readPlanSet(profile?.plan_options);
  const chosen = isPlan(profile?.plan) ? profile.plan : null;
  const chosenIndex = chosen && saved ? saved.plans.findIndex((p) => p.question === chosen.question) : -1;

  return (
    <>
      <Header locale={locale} wide />
      <section className="grain on-dark relative overflow-hidden bg-wine text-paper">
        <div className="pointer-events-none absolute inset-x-0 -bottom-24 mx-auto h-64 max-w-3xl opacity-50" aria-hidden>
          <Sunrise animate={false} />
        </div>
        <div className="relative mx-auto w-full max-w-5xl px-5 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
          <p className="text-[12px] font-semibold tracking-[0.18em] text-brass uppercase">{d.kicker}</p>
          <h1 className="font-display mt-3 max-w-2xl text-[2rem] leading-[1.15] font-bold text-balance sm:text-[2.75rem]">{d.title}</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-paper/80 sm:text-base">{d.lead}</p>
          <p className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full border border-paper/25 bg-paper/5 px-3.5 py-1.5 text-[13px] text-paper/90">
            <span className="shrink-0 text-brass">{d.goal}</span>
            <span className="truncate">{ladder.ultimate.title}</span>
          </p>
        </div>
      </section>
      <main className="mx-auto w-full max-w-5xl px-5 pb-12 sm:px-8">
        <PlanPicker locale={locale} initial={saved} chosenIndex={chosenIndex} />
      </main>
    </>
  );
}
