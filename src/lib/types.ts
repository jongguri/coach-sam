export type CoachStyle = "warm" | "balanced" | "challenging";

export type Profile = {
  id: string;
  display_name: string | null;
  coach_style: CoachStyle;
  about_me: string | null;
};

export type Goal = {
  id: string;
  title: string;
  description: string | null;
  status: "active" | "achieved" | "paused" | "dropped";
  created_at: string;
};

export type CoachingSession = {
  id: string;
  goal_id: string | null;
  status: "active" | "completed";
  coach_style: CoachStyle;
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
  status: "open" | "done" | "dropped";
  reflection: string | null;
  created_at: string;
  completed_at: string | null;
};
