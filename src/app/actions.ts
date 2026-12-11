"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { isCoachStyle } from "@/lib/coach/styles";
import { isGoalCategory } from "@/lib/coach/business";
import { cookies } from "next/headers";
import { isLocale, LOCALE_COOKIE, t } from "@/lib/i18n";
import { setUltimateGoal, setWeeklyGoal } from "@/lib/coach/engine";
import { isWeeklyStatus } from "@/lib/goals";
import { PENDING_GOAL_COOKIE } from "@/lib/pending-goal";
import { lookupBusiness, readAnalysis, type BusinessInfo } from "@/lib/business-lookup";
import type { Locale } from "@/lib/types";

async function requireUser() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function signOut() {
  const { supabase } = await getUser();
  await supabase.auth.signOut();
  redirect("/");
}

export async function updateProfile(formData: FormData) {
  const { supabase, user } = await requireUser();
  const style = formData.get("coach_style");
  const text = (k: string) => String(formData.get(k) ?? "").trim() || null;
  const update: Record<string, unknown> = {
    display_name: text("display_name"),
    about_me: text("about_me"),
    business_name: text("business_name"),
    industry: text("industry"),
    business_stage: text("business_stage"),
    monthly_revenue: text("monthly_revenue"),
    margin: text("margin"),
    team_size: text("team_size"),
    biggest_challenge: text("biggest_challenge"),
    weekly_reminder: formData.get("weekly_reminder") === "on",
    updated_at: new Date().toISOString(),
  };
  if (isCoachStyle(style)) update.coach_style = style;
  const locale = formData.get("locale");
  if (isLocale(locale)) {
    update.locale = locale;
    await rememberLocale(locale);
  }
  await supabase.from("profiles").upsert({ id: user.id, ...update });
  revalidatePath("/", "layout");
  redirect("/?saved=1");
}

async function rememberLocale(locale: Locale) {
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}

/** 로그인 화면에서 고른 언어를 기억해요. 새로 가입한 계정이면 프로필에도 저장해요. */
export async function setLocalePreference(locale: string, isNewAccount = false) {
  if (!isLocale(locale)) return;
  await rememberLocale(locale);
  if (!isNewAccount) return;
  const { supabase, user } = await getUser();
  if (user) await supabase.from("profiles").upsert({ id: user.id, locale, updated_at: new Date().toISOString() });
}

export async function setCoachStyle(style: string) {
  const { supabase, user } = await requireUser();
  if (!isCoachStyle(style)) return;
  await supabase.from("profiles").upsert({ id: user.id, coach_style: style, updated_at: new Date().toISOString() });
  revalidatePath("/", "layout");
}

export async function createGoal(formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const text = (k: string) => String(formData.get(k) ?? "").trim() || null;
  const category = formData.get("category");
  await supabase.from("goals").insert({
    user_id: user.id,
    title,
    description: text("description"),
    category: isGoalCategory(category) ? category : "other",
    metric: text("metric"),
    current_value: text("current_value"),
    target_value: text("target_value"),
    deadline: text("deadline"),
    level: "milestone",
  });
  revalidatePath("/");
}

// ---------------- 목표 사다리 ----------------

/** 목표 설정 첫 화면: 홈페이지 주소나 회사 이름으로 사업 정보를 찾아와요. 로그인한 사람만. */
export async function findBusiness(query: string, locale: Locale): Promise<BusinessInfo> {
  await requireUser();
  return lookupBusiness(String(query ?? ""), isLocale(locale) ? locale : "ko");
}

/** 첫 설정 및 목표 페이지: 최종 사업 목표와 이번 주 목표를 저장해요. */
export async function saveGoalLadder(formData: FormData) {
  const { supabase, user } = await requireUser();
  const text = (k: string) => String(formData.get(k) ?? "").trim();
  const opt = (k: string) => text(k) || null;
  const ultimate = text("ultimate_title");
  if (!ultimate) return;
  // 소개 페이지에서 넘어온 임시 목표 쿠키는 저장했으니 지워요.
  (await cookies()).delete(PENDING_GOAL_COOKIE);

  // 첫 설정에서 받은 이름·사업 한 줄
  const profilePatch: Record<string, unknown> = {};
  if (text("display_name")) profilePatch.display_name = text("display_name");
  if (text("industry")) profilePatch.industry = text("industry");
  if (text("business_name")) profilePatch.business_name = text("business_name");
  const analysis = readAnalysis(text("business_analysis"));
  if (analysis) profilePatch.business_analysis = analysis;
  if (Object.keys(profilePatch).length) {
    await supabase.from("profiles").upsert({ id: user.id, ...profilePatch, updated_at: new Date().toISOString() });
  }

  // 예전에 만든 목표로 미리 채웠다면, 새로 만들지 않고 그 목표를 최종 목표로 올려요.
  const fromGoal = text("from_goal_id");
  if (fromGoal) {
    await supabase.from("goals").update({ level: "ultimate" }).eq("id", fromGoal).eq("user_id", user.id).eq("status", "active");
  }
  await setUltimateGoal(supabase, user.id, {
    title: ultimate,
    metric: opt("ultimate_metric"),
    current_value: opt("ultimate_current"),
    target_value: opt("ultimate_target"),
    deadline: opt("ultimate_deadline"),
  });
  if (text("week_title")) {
    await setWeeklyGoal(supabase, user.id, { title: text("week_title"), target_value: opt("week_target") });
  }
  revalidatePath("/", "layout");
  // 첫 설정을 마치면 목표에 닿는 4가지 플랜을 고르러 가요.
  redirect(formData.get("welcome") ? "/plan" : "/?saved=1");
}

export async function saveThisWeekGoal(formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("week_title") ?? "").trim();
  if (!title) return;
  await setWeeklyGoal(supabase, user.id, {
    title,
    target_value: String(formData.get("week_target") ?? "").trim() || null,
  });
  revalidatePath("/");
}

/** 주간 목표 결과 기록 (달성 / 일부 달성 / 미달성) */
export async function reviewWeeklyGoal(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = String(formData.get("id") ?? "");
  const status = formData.get("status");
  if (!id || !isWeeklyStatus(status)) return;
  const now = new Date().toISOString();
  await supabase
    .from("weekly_goals")
    .update({
      status,
      result_value: String(formData.get("result_value") ?? "").trim() || null,
      reviewed_at: status === "active" ? null : now,
      updated_at: now,
    })
    .eq("id", id)
    .eq("user_id", user.id);
  revalidatePath("/");
}

export async function updateGoalStatus(goalId: string, status: "active" | "achieved" | "paused" | "dropped") {
  const { supabase, user } = await requireUser();
  await supabase
    .from("goals")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", goalId)
    .eq("user_id", user.id);
  revalidatePath("/");
}

export async function updateActionStatus(actionId: string, status: "open" | "done" | "dropped", reflection?: string) {
  const { supabase, user } = await requireUser();
  await supabase
    .from("action_items")
    .update({
      status,
      reflection: reflection?.trim() || undefined,
      completed_at: status === "open" ? null : new Date().toISOString(),
    })
    .eq("id", actionId)
    .eq("user_id", user.id);
  revalidatePath("/");
}

// ---------------- 텔레그램 연결 ----------------

export async function createTelegramLink(locale: Locale = "ko"): Promise<{ url: string } | { error: string }> {
  const { supabase, user } = await requireUser();
  const d = t(locale).telegram;
  const { telegramConfigured, getBotUsername, ensureWebhook } = await import("@/lib/telegram/api");
  if (!telegramConfigured()) return { error: d.notConfigured };
  try {
    await ensureWebhook();
    const username = await getBotUsername();
    const code = crypto.randomUUID().replace(/-/g, "");
    const { error } = await supabase.from("telegram_link_codes").insert({
      code,
      user_id: user.id,
      expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    });
    if (error) return { error: error.message };
    return { url: `https://t.me/${username}?start=${code}` };
  } catch (e) {
    console.error("telegram link error", e);
    return { error: d.linkFailed };
  }
}

export async function unlinkTelegram() {
  const { supabase, user } = await requireUser();
  await supabase
    .from("profiles")
    .update({ telegram_chat_id: null, telegram_username: null, telegram_linked_at: null })
    .eq("id", user.id);
  revalidatePath("/", "layout");
}

// ---------------- 코칭 요약 직접 수정 ----------------

export async function saveClientSummary(formData: FormData) {
  const { supabase, user } = await requireUser();
  const { data: prof } = await supabase.from("profiles").select("locale").eq("id", user.id).maybeSingle();
  const text = (k: string) => String(formData.get(k) ?? "").trim();
  const lines = (k: string) =>
    text(k)
      .split("\n")
      .map((l) => l.replace(/^[-•·]\s*/, "").trim())
      .filter(Boolean);
  await supabase.from("client_summaries").insert({
    user_id: user.id,
    source: "user",
    content: {
      overview: text("overview"),
      business_snapshot: text("business_snapshot"),
      goals_now: lines("goals_now"),
      key_challenges: lines("key_challenges"),
      progress: lines("progress"),
      patterns: lines("patterns"),
      next_focus: text("next_focus"),
      relationship: text("relationship"),
    },
    changes: [t(prof?.locale as Locale).summary.userEdited],
  });
  revalidatePath("/");
  redirect("/summary?saved=1");
}
