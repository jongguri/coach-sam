import type { SupabaseClient } from "@supabase/supabase-js";
import type { ActionItem, CoachingSession, Goal, Profile } from "@/lib/types";
import { isCoachStyle } from "./styles";
import type { CoachContext } from "./prompt";
import type { ClientSummary } from "@/lib/types";
import { loadGoalLadder } from "@/lib/goals";

export async function loadCoachContext(
  supabase: SupabaseClient,
  userId: string,
  session: CoachingSession,
): Promise<CoachContext> {
  const [profileRes, goalsRes, pastRes, openRes, recentRes, summaryRes, ladder] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).single(),
    supabase.from("goals").select("*").eq("user_id", userId).eq("status", "active").order("created_at"),
    supabase
      .from("coaching_sessions")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "completed")
      .lt("started_at", session.started_at)
      .order("started_at", { ascending: false })
      .limit(5),
    supabase
      .from("action_items")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "open")
      .neq("session_id", session.id)
      .order("created_at"),
    supabase
      .from("action_items")
      .select("*")
      .eq("user_id", userId)
      .neq("status", "open")
      .is("reviewed_session_id", null)
      .order("completed_at", { ascending: false })
      .limit(10),
    supabase
      .from("client_summaries")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    loadGoalLadder(supabase, userId),
  ]);

  const profile = (profileRes.data ?? {
    id: userId,
    display_name: null,
    coach_style: "balanced",
    about_me: null,
  }) as Profile;
  const goals = (goalsRes.data ?? []) as Goal[];

  return {
    profile,
    style: isCoachStyle(session.coach_style) ? session.coach_style : profile.coach_style,
    goals,
    focusGoal: goals.find((g) => g.id === session.goal_id) ?? null,
    pastSessions: (pastRes.data ?? []) as CoachingSession[],
    openActions: (openRes.data ?? []) as ActionItem[],
    recentActions: (recentRes.data ?? []) as ActionItem[],
    clientSummary: (summaryRes.data as ClientSummary | null) ?? null,
    ladder,
    locale: profile.locale === "en" ? "en" : "ko",
  };
}
