import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { getUser } from "@/lib/supabase/server";
import { loadGoalLadder } from "@/lib/goals";
import { requestLocale } from "@/lib/locale";
import { isPlan } from "@/lib/plans";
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
  const saved = Array.isArray(profile?.plan_options) ? profile.plan_options.filter(isPlan) : [];
  const chosen = isPlan(profile?.plan) ? profile.plan : null;
  const chosenIndex = chosen ? saved.findIndex((p) => p.title === chosen.title) : -1;

  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-5xl px-5 py-10">
        <section className="max-w-2xl">
          <p className="text-xs tracking-[0.18em] text-brand uppercase">{d.kicker}</p>
          <h1 className="font-display mt-3 text-[1.9rem] leading-tight font-bold sm:text-[2.4rem]">{d.title}</h1>
          <p className="mt-3 text-sub">{d.lead}</p>
          <p className="mt-4 border-l-2 border-brass pl-3 text-sm text-ink">{ladder.ultimate.title}</p>
        </section>
        <PlanPicker locale={locale} initial={saved.length === 4 ? saved : null} chosenIndex={chosenIndex} />
      </main>
    </>
  );
}
