"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { isCoachStyle } from "@/lib/coach/styles";
import { isGoalCategory } from "@/lib/coach/business";

async function requireUser() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function signOut() {
  const { supabase } = await getUser();
  await supabase.auth.signOut();
  redirect("/login");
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
  await supabase.from("profiles").upsert({ id: user.id, ...update });
  revalidatePath("/", "layout");
  redirect("/?saved=1");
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
  });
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

export async function createTelegramLink(): Promise<{ url: string } | { error: string }> {
  const { supabase, user } = await requireUser();
  const { telegramConfigured, getBotUsername, ensureWebhook } = await import("@/lib/telegram/api");
  if (!telegramConfigured()) return { error: "텔레그램 봇이 아직 설정되지 않았어요." };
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
    return { error: "텔레그램 연결을 준비하지 못했어요. 잠시 후 다시 시도해 주세요." };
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
    changes: ["대표가 직접 수정"],
  });
  revalidatePath("/");
  redirect("/summary?saved=1");
}
