import type { Locale } from "@/lib/types";
import type { Track } from "@/lib/coaches";

const ko = {
  plan: {
    kicker: "목표까지 가는 길",
    title: "목표에 닿는 4가지 플랜이에요",
    lead: "대표님의 목표와 사업 정보를 보고 서로 다른 방향의 길을 만들었어요. 가장 끌리는 하나를 고르면 그 길을 함께 갈 코치를 바로 배정해 드려요.",
    loading: "목표를 보고 4가지 플랜을 만들고 있어요",
    loadingSub: "보통 10~20초 걸려요.",
    error: "플랜을 만들지 못했어요. 잠시 후 다시 시도해 주세요.",
    retry: "다시 만들기",
    regenerate: "다른 플랜 보기",
    firstWeek: "이번 주 첫 행동",
    choose: "이 플랜으로 시작",
    choosing: "코치를 배정하는 중...",
    note: "플랜은 대표님이 고르고 다듬는 출발점이에요. 코치와 이야기하며 언제든 바꿀 수 있어요.",
    tracks: { growth: "매출 성장", profit: "수익성", customer: "고객·제품", systems: "시스템·팀" } as Record<Track, string>,
    skip: "나중에 고를게요",
  },
  coach: {
    kicker: "배정된 코치",
    title: (name: string) => `${name} 코치가 함께해요`,
    twin: "AI 분신",
    twinNote: (name: string) => `${name} 코치 본인의 코칭 방식으로 만든 AI 분신이 코칭과 콜을 진행해요. 실제 사람이 실시간으로 답하는 것은 아니에요.`,
    career: "경력",
    style: "코칭 스타일",
    plan: "고른 플랜",
    call: "코치와 첫 콜 시작",
    callNote: "첫 콜 1분은 무료로 체험해요.",
    later: "대시보드로",
    changePlan: "플랜 다시 고르기",
    none: "코치 명단을 준비하고 있어요. 그동안 Coach Sam이 고른 플랜으로 코칭해 드려요.",
    defaultName: "Coach Sam",
  },
  trial: {
    badge: "무료 체험 1분",
    left: (s: number) => `무료 체험 ${s}초 남음`,
    pausedTitle: (name: string) => `${name} 코치와 계속 이야기할까요?`,
    pausedLead: "무료 체험 1분이 끝나 통화를 잠시 멈췄어요. Pro를 시작하면 이 통화를 바로 이어가요.",
    offer: "7일 무료, 이후 월 $19. 언제든 해지할 수 있어요.",
    points: ["음성 콜과 텔레그램 코칭 무제한", "매주 목표 점검과 코칭 요약", "대표님 사업을 기억하는 코치"],
    resume: "통화 이어가기",
    end: "오늘은 여기까지",
    notReady: "결제를 준비하고 있어요. 요금제 페이지에서 다시 시도해 주세요.",
    billingLink: "요금제 페이지로",
    used: "무료 체험 콜을 모두 쓰셨어요. Pro를 시작하면 계속 통화할 수 있어요.",
  },
};

export type OnboardDict = typeof ko;

const en: OnboardDict = {
  plan: {
    kicker: "Your path to the goal",
    title: "Four plans to reach your goal",
    lead: "We looked at your goal and business and drafted four different paths. Pick the one that pulls you most and we'll assign a coach to walk it with you.",
    loading: "Drafting four plans from your goal",
    loadingSub: "This usually takes 10 to 20 seconds.",
    error: "We couldn't draft the plans. Please try again shortly.",
    retry: "Try again",
    regenerate: "Show other plans",
    firstWeek: "First move this week",
    choose: "Start with this plan",
    choosing: "Assigning your coach...",
    note: "A plan is a starting point you choose and refine. You can change it anytime with your coach.",
    tracks: { growth: "Revenue growth", profit: "Profitability", customer: "Customers & product", systems: "Systems & team" },
    skip: "I'll pick later",
  },
  coach: {
    kicker: "Your coach",
    title: (name) => `${name} is your coach`,
    twin: "AI twin",
    twinNote: (name) => `An AI twin built on ${name}'s own coaching approach runs your coaching and calls. It is not a person answering live.`,
    career: "Background",
    style: "Coaching style",
    plan: "Your plan",
    call: "Start your first call",
    callNote: "The first minute of your first call is free.",
    later: "Go to dashboard",
    changePlan: "Pick another plan",
    none: "We're preparing our coach roster. Until then, Coach Sam will coach you on the plan you picked.",
    defaultName: "Coach Sam",
  },
  trial: {
    badge: "1-minute free trial",
    left: (s) => `${s}s of free trial left`,
    pausedTitle: (name) => `Keep talking with ${name}?`,
    pausedLead: "Your free minute is up, so we paused the call. Start Pro and pick up right where you left off.",
    offer: "7 days free, then $19/month. Cancel anytime.",
    points: ["Unlimited voice calls and Telegram coaching", "Weekly goal check-ins and coaching summaries", "A coach that remembers your business"],
    resume: "Resume call",
    end: "That's it for today",
    notReady: "Checkout is getting ready. Please try again from the billing page.",
    billingLink: "Go to billing",
    used: "You've used your free trial calls. Start Pro to keep talking.",
  },
};

export function to(locale: Locale): OnboardDict {
  return locale === "en" ? en : ko;
}
