import type { GoalCategory } from "@/lib/types";

export const BUSINESS_STAGES = ["예비 창업", "초기 (첫 매출~PMF 전)", "성장 (PMF 이후 확장 중)", "안정·확장 (조직화 단계)"];

export const GOAL_CATEGORIES: Record<GoalCategory, { label: string; emoji: string; example: string; metric: string }> = {
  revenue: { label: "매출", emoji: "💰", example: "6월까지 월 매출 5천만원 달성", metric: "월 매출" },
  margin: { label: "마진·수익성", emoji: "📈", example: "영업이익률 10% → 20%로 개선", metric: "영업이익률" },
  customers: { label: "고객", emoji: "🤝", example: "신규 유료 고객 월 30명 확보", metric: "신규 유료 고객 수" },
  growth: { label: "성장·확장", emoji: "🚀", example: "두 번째 매장(채널) 오픈", metric: "채널 수" },
  team: { label: "팀·운영", emoji: "🧩", example: "대표 업무 시간 주 20시간 확보", metric: "대표가 직접 하는 운영 시간" },
  other: { label: "기타", emoji: "🎯", example: "투자 유치 준비 완료", metric: "" },
};

export function isGoalCategory(v: unknown): v is GoalCategory {
  return typeof v === "string" && v in GOAL_CATEGORIES;
}
