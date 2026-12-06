import type { SupabaseClient } from "@supabase/supabase-js";
import type { Goal, WeeklyGoal } from "@/lib/types";
import { previousWeekStart, weekStart } from "@/lib/week";

export type GoalLadder = {
  ultimate: Goal | null;
  thisWeek: WeeklyGoal | null;
  /** 아직 결과를 돌아보지 않은 지난 주간 목표 (가장 최근 것) */
  unreviewed: WeeklyGoal | null;
  history: WeeklyGoal[]; // 최신순, 이번 주 포함
  currentWeek: string;
  previousWeek: string;
};

/** 최종 사업 목표 → 주간 목표 사다리를 한 번에 읽어요. */
export async function loadGoalLadder(db: SupabaseClient, userId: string, now = new Date()): Promise<GoalLadder> {
  const currentWeek = weekStart(now);
  const [ult, weeks] = await Promise.all([
    db
      .from("goals")
      .select("*")
      .eq("user_id", userId)
      .eq("level", "ultimate")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    db.from("weekly_goals").select("*").eq("user_id", userId).order("week_start", { ascending: false }).limit(12),
  ]);
  const history = (weeks.data ?? []) as WeeklyGoal[];
  return {
    ultimate: (ult.data as Goal | null) ?? null,
    thisWeek: history.find((w) => w.week_start === currentWeek) ?? null,
    unreviewed: history.find((w) => w.week_start < currentWeek && w.status === "active") ?? null,
    history,
    currentWeek,
    previousWeek: previousWeekStart(now),
  };
}

export const WEEKLY_STATUSES = ["active", "achieved", "partial", "missed"] as const;
export function isWeeklyStatus(v: unknown): v is (typeof WEEKLY_STATUSES)[number] {
  return typeof v === "string" && (WEEKLY_STATUSES as readonly string[]).includes(v);
}
