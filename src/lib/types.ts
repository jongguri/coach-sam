export type CoachStyle = "warm" | "balanced" | "challenging" | "focus";

export type Profile = {
  id: string;
  display_name: string | null;
  coach_style: CoachStyle;
  about_me: string | null;
  business_name?: string | null;
  industry?: string | null;
  business_stage?: string | null;
  monthly_revenue?: string | null;
  margin?: string | null;
  team_size?: string | null;
  biggest_challenge?: string | null;
  telegram_chat_id?: number | null;
  telegram_username?: string | null;
  weekly_reminder?: boolean;
  locale?: Locale;
  /** 온보딩 뒤 만든 4가지 플랜, 고른 플랜, 배정된 코치 (migration 0007) */
  plan_options?: unknown;
  plan?: unknown;
  coach_id?: string | null;
  /** 온보딩 사업 분석 (migration 0008, src/lib/business-lookup.ts BusinessAnalysis) */
  business_analysis?: unknown;
};

export type GoalCategory = "revenue" | "margin" | "customers" | "growth" | "team" | "other";

export type Goal = {
  id: string;
  title: string;
  description: string | null;
  status: "active" | "achieved" | "paused" | "dropped";
  level?: "ultimate" | "milestone";
  category?: GoalCategory | null;
  metric?: string | null;
  current_value?: string | null;
  target_value?: string | null;
  deadline?: string | null;
  created_at: string;
};

export type CoachingSession = {
  id: string;
  goal_id: string | null;
  status: "active" | "completed";
  coach_style: CoachStyle;
  channel?: "web" | "telegram" | "video";
  summary: string | null;
  insights: string[] | null;
  started_at: string;
  ended_at: string | null;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

export type ActionItem = {
  id: string;
  session_id: string | null;
  goal_id: string | null;
  title: string;
  due_date: string | null;
  weekly_goal_id?: string | null;
  status: "open" | "done" | "dropped";
  reflection: string | null;
  created_at: string;
  completed_at: string | null;
};

export type ClientSummaryContent = {
  overview: string;
  business_snapshot: string;
  goals_now: string[];
  key_challenges: string[];
  progress: string[];
  patterns: string[];
  next_focus: string;
  relationship: string;
};

export type ClientSummary = {
  id: string;
  session_id: string | null;
  source: "auto" | "user";
  content: ClientSummaryContent;
  changes: string[];
  created_at: string;
};

export type Locale = "ko" | "en";

export type WeeklyGoalStatus = "active" | "achieved" | "partial" | "missed";

export type WeeklyGoal = {
  id: string;
  ultimate_goal_id: string | null;
  week_start: string; // YYYY-MM-DD (월요일, 한국 시간)
  title: string;
  target_value: string | null;
  result_value: string | null;
  status: WeeklyGoalStatus;
  reflection: string | null;
  session_id: string | null;
  reviewed_at: string | null;
  created_at: string;
};
