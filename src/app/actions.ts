"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { isCoachStyle } from "@/lib/coach/styles";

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
  const update: Record<string, unknown> = {
    display_name: String(formData.get("display_name") ?? "").trim() || null,
    about_me: String(formData.get("about_me") ?? "").trim() || null,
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
  await supabase.from("goals").insert({
    user_id: user.id,
    title,
    description: String(formData.get("description") ?? "").trim() || null,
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

export async function startSession(formData: FormData) {
  const { supabase, user } = await requireUser();

  // 진행 중인 세션이 있으면 이어서 진행
  const { data: active } = await supabase
    .from("coaching_sessions")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (active) redirect(`/session/${active.id}`);

  const { data: profile } = await supabase.from("profiles").select("coach_style").eq("id", user.id).single();
  const styleInput = formData.get("coach_style");
  const style = isCoachStyle(styleInput) ? styleInput : (profile?.coach_style ?? "balanced");
  if (isCoachStyle(styleInput) && styleInput !== profile?.coach_style) {
    await supabase.from("profiles").upsert({ id: user.id, coach_style: styleInput });
  }
  const goalId = String(formData.get("goal_id") ?? "") || null;

  const { data, error } = await supabase
    .from("coaching_sessions")
    .insert({ user_id: user.id, coach_style: style, goal_id: goalId })
    .select("id")
    .single();
  if (error || !data) throw new Error(error?.message ?? "세션을 만들지 못했어요.");
  redirect(`/session/${data.id}`);
}

export async function changeSessionStyle(sessionId: string, style: string) {
  const { supabase, user } = await requireUser();
  if (!isCoachStyle(style)) return;
  await supabase
    .from("coaching_sessions")
    .update({ coach_style: style })
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .eq("status", "active");
  await supabase.from("profiles").upsert({ id: user.id, coach_style: style });
}

export type FinalizePayload = {
  summary: string;
  insights: string[];
  action_items: { title: string; due_date: string | null }[];
  reviewed_actions: { id: string; status: "done" | "dropped" | "open"; reflection: string | null }[];
};

export async function finalizeSession(sessionId: string, payload: FinalizePayload) {
  const { supabase, user } = await requireUser();
  const now = new Date().toISOString();

  const { data: session } = await supabase
    .from("coaching_sessions")
    .select("id, goal_id")
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .single();
  if (!session) throw new Error("세션을 찾을 수 없어요.");

  const actions = payload.action_items
    .map((a) => ({ ...a, title: a.title.trim() }))
    .filter((a) => a.title);
  if (actions.length) {
    await supabase.from("action_items").insert(
      actions.map((a) => ({
        user_id: user.id,
        session_id: sessionId,
        goal_id: session.goal_id,
        title: a.title,
        due_date: a.due_date || null,
      })),
    );
  }

  for (const r of payload.reviewed_actions) {
    await supabase
      .from("action_items")
      .update({
        status: r.status,
        reflection: r.reflection,
        reviewed_session_id: sessionId,
        completed_at: r.status === "open" ? null : now,
      })
      .eq("id", r.id)
      .eq("user_id", user.id);
  }

  // 사용자가 대시보드에서 직접 완료/중단 처리한 항목도 이번 세션에서 다뤄진 것으로 표시
  await supabase
    .from("action_items")
    .update({ reviewed_session_id: sessionId })
    .eq("user_id", user.id)
    .neq("status", "open")
    .is("reviewed_session_id", null)
    .neq("session_id", sessionId);

  await supabase
    .from("coaching_sessions")
    .update({
      status: "completed",
      summary: payload.summary.trim() || null,
      insights: payload.insights.map((s) => s.trim()).filter(Boolean),
      ended_at: now,
    })
    .eq("id", sessionId)
    .eq("user_id", user.id);

  revalidatePath("/");
  redirect(`/session/${sessionId}?done=1`);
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

export async function deleteSession(sessionId: string) {
  const { supabase, user } = await requireUser();
  await supabase.from("coaching_sessions").delete().eq("id", sessionId).eq("user_id", user.id);
  revalidatePath("/");
  redirect("/");
}
