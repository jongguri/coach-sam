/**
 * FounderCoach 요금제. 가격을 바꾸면 운영자 화면(/admin/billing)에서 PayPal 플랜을 새로 만들어야 실제 결제 금액이 바뀌어요.
 * PayPal은 원화(KRW)를 지원하지 않아 달러로 받습니다.
 */
export const PRO_PLAN = {
  code: "pro_monthly",
  name: "FounderCoach Pro",
  priceUsd: "19",
  currency: "USD",
  trialDays: 7,
} as const;

/** 결제가 유효한 상태: 체험 중도 ACTIVE 로 와요. */
export const PAID_STATUSES = ["ACTIVE"] as const;

export function isPaidStatus(status: string | null | undefined) {
  return status === "ACTIVE";
}

/** 구독 전 무료 체험 콜: 한 번에 몇 초, 모두 몇 번까지. */
export const TRIAL_SECONDS = 120;
export const TRIAL_CALLS = 3;
