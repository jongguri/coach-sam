"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { loadGoalLadder } from "@/lib/goals";
import { generatePlans, isPlan, type Plan } from "@/lib/plans";
import { coachForTrack } from "@/lib/coaches";
import { requestLocale } from "@/lib/locale";
import type { Profile } from "@/lib/types";

/** 저장해 둔 4가지 플랜을 돌려주고, 없으면 새로 만들어 저장해요. */
export async function getOrCreatePlans(): Promise<Plan[] | null> {
  const { supabase, user } = await getUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  const profile = data as Profile | null;
  if (!profile) return null;
  const saved = Array.isArray(profile.plan_options) ? profile.plan_options.filter(isPlan) : [];
  if (saved.length === 4) return saved;
  const ladder = await loadGoalLadder(supabase, user.id);
  if (!ladder.ultimate) return null;
  const plans = await generatePlans(profile, ladder, await requestLocale(profile.locale));
  if (plans) await supabase.from("profiles").update({ plan_options: plans }).eq("id", user.id);
  return plans;
}

/** 목표가 바뀌었을 때 등: 플랜을 다시 만들어요. */
export async function regeneratePlans(): Promise<Plan[] | null> {
  const { supabase, user } = await getUser();
  if (!user) return null;
  await supabase.from("profiles").update({ plan_options: null }).eq("id", user.id);
  return getOrCreatePlans();
}

/** 플랜을 고르면 그 방향을 맡은 코치를 바로 배정하고 코치 소개로 가요. */
export async function choosePlan(formData: FormData) {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const index = Number(formData.get("index"));
  const { data } = await supabase.from("profiles").select("plan_options").eq("id", user.id).single();
  const options = Array.isArray(data?.plan_options) ? (data.plan_options as unknown[]).filter(isPlan) : [];
  const plan = options[index];
  if (!plan) redirect("/plan");
  const coach = coachForTrack(plan.track);
  await supabase
    .from("profiles")
    .update({
      plan,
      coach_id: coach?.id ?? null,
      ...(coach ? { coach_style: coach.style } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);
  revalidatePath("/", "layout");
  redirect("/coach");
}
