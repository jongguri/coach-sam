/**
 * 소개 페이지 첫 화면에서 방문자가 적은 비즈니스 목표.
 * 가입 전이라 DB에 저장할 곳이 없어, 하루짜리 쿠키에 담아 두었다가
 * 가입 후 목표 설정 화면(/goals)의 최종 목표 칸에 미리 채워요. URL에는 싣지 않아요.
 */
export const PENDING_GOAL_COOKIE = "cs_goal";
export const PENDING_GOAL_MAX = 200;

export function decodePendingGoal(raw: string | undefined): string {
  if (!raw) return "";
  try {
    return decodeURIComponent(raw).slice(0, PENDING_GOAL_MAX).trim();
  } catch {
    return "";
  }
}
