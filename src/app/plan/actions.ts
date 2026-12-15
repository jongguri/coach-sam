"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { loadGoalLadder } from "@/lib/goals";
import { generatePlans, readPlanSet, type PlanSet } from "@/lib/plans";
import { requestLocale } from "@/lib/locale";
import type { Profile } from "@/lib/types";

/** 저장해 둔 4가지 방법론을 돌려주고, 없으면 새로 만들어 저장해요. */
export async function getOrCreatePlans(): Promise<PlanSet | null> {
  const { supabase, user } = await getUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  const profile = data as Profile | null;
  if (!profile) return null;
  const saved = readPlanSet(profile.plan_options);
  if (saved) return saved;
  const ladder = await loadGoalLadder(supabase, user.id);
  if (!ladder.ultimate) return null;
  const plans = await generatePlans(profile, ladder, await requestLocale(profile.locale));
  if (plans) await supabase.from("profiles").update({ plan_options: plans }).eq("id", user.id);
  return plans;
}

/** 목표가 바뀌었을 때 등: 플랜을 다시 만들어요. */
export async function regeneratePlans(): Promise<PlanSet | null> {
  const { supabase, user } = await getUser();
  if (!user) return null;
  await supabase.from("profiles").update({ plan_options: null }).eq("id", user.id);
  return getOrCreatePlans();
}

/** 플랜을 고르면 코치 고르기(Sam 또는 Jun)로 가요. 이미 고른 코치가 있으면 그대로 두고 코치 화면으로 가요. */
export async function choosePlan(formData: FormData) {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const index = Number(formData.get("index"));
  const { data } = await supabase.from("profiles").select("plan_options").eq("id", user.id).single();
  const plan = readPlanSet(data?.plan_options)?.plans[index];
  if (!plan) redirect("/plan");
  await supabase.from("profiles").update({ plan, updated_at: new Date().toISOString() }).eq("id", user.id);
  revalidatePath("/", "layout");
  redirect("/coach");
}
