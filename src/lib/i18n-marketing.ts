import { PRO_PLAN } from "@/lib/billing/plans";
import type { Locale } from "@/lib/types";

/** 공개 소개 페이지와 요금제·결제 화면 문구 (한국어 / English). */

const price = `$${PRO_PLAN.priceUsd}`;
const trial = PRO_PLAN.trialDays;

const ko = {
  meta: {
    title: "Coach Sam · 창업가를 위한 AI 비즈니스 코치",
    description:
      "매출·마진·성장 목표를 가진 대표를 위한 AI 비즈니스 코치. 텔레그램에서 매주 코칭하고, 목표와 실행을 끝까지 함께 추적해요.",
  },
  nav: { how: "작동 방식", principles: "코칭 원칙", pricing: "요금", faq: "FAQ", login: "로그인", start: "무료로 시작하기" },
  hero: {
    eyebrow: "창업가·대표를 위한 AI 비즈니스 코치",
    title1: "대표님의 다음 성장은",
    title2: "더 좋은 질문에서 시작돼요.",
    lead: "Coach Sam은 답을 대신 정해주는 챗봇이 아니에요. 최종 사업 목표에서 출발해 매주 한 번, 관점을 바꾸는 질문으로 대표님이 스스로 다음 수를 찾고 실행하도록 돕는 코치예요.",
    cta: `${trial}일 무료로 시작하기`,
    secondary: "코칭 원칙 보기",
    points: ["국제코칭연맹(ICF) 핵심 역량 기반", "텔레그램에서 바로 코칭", "언제든 해지"],
  },
  chat: {
    title: "Coach Sam",
    status: "텔레그램 · 월요일 오전 9:00",
    msgs: [
      { me: false, text: "지난주 목표는 '재구매 제안 20명, 5건 성사'였죠. 결과는 어땠나요?" },
      { me: true, text: "제안은 20명 다 했는데 성사는 2건이에요." },
      { me: false, text: "2건을 만든 대화와 나머지 18건은 무엇이 달랐나요?" },
      { me: true, text: "성사된 두 분은 제가 먼저 전화를 했네요… 이번 주는 전화로 15명 해볼게요." },
    ],
    note: "대표님이 스스로 정한 이번 주 액션이 자동으로 기록돼요.",
  },
  problem: {
    kicker: "왜 코칭이 필요할까요",
    title: "혼자 결정하는 대표에게 자주 생기는 일",
    items: [
      { t: "바쁜데 숫자는 그대로", d: "하루 종일 일했는데 매출과 마진은 몇 달째 제자리예요. 무엇이 진짜 레버인지 멈춰서 볼 시간이 없어요." },
      { t: "조언은 넘치는데 내 사업엔 안 맞아요", d: "책, 유튜브, 선배의 정답은 많지만 내 상황과 숫자에 맞춘 판단은 결국 혼자 해야 해요." },
      { t: "정한 건 많은데 흐지부지", d: "다짐은 매주 새로 하지만 지난주 결정이 어떻게 됐는지 아무도 묻지 않아요." },
    ],
  },
  pillars: {
    kicker: "Coach Sam이 다른 점",
    title: "목표, 질문, 기억, 리듬. 코칭의 네 기둥",
    items: [
      {
        icon: "🎯",
        t: "목표 사다리",
        d: "숫자와 기한이 있는 최종 사업 목표 하나, 그리고 그 목표로 이어지는 이번 주 목표. 모든 대화가 이 사다리에서 출발해요.",
      },
      {
        icon: "❓",
        t: "답 대신 질문",
        d: "정답을 처방하지 않아요. 한 번에 질문 하나로 가정을 흔들고, 선택과 결정은 대표님이 해요. 그래서 실행이 내 것이 돼요.",
      },
      {
        icon: "🧠",
        t: "세션을 넘어 기억",
        d: "사업 현황, 반복되는 패턴, 지난 약속을 코칭 요약으로 정리해 다음 세션에 이어가요. 요약은 웹에서 보고 직접 고칠 수 있어요.",
      },
      {
        icon: "🗓️",
        t: "매주 리듬",
        d: "월요일엔 이번 주 목표를 정하고, 다음 세션은 '해보니 어땠나요?'로 시작해요. 실행과 회고가 주 단위로 쌓여요.",
      },
    ],
  },
  how: {
    kicker: "작동 방식",
    title: "3분이면 첫 코칭을 시작해요",
    steps: [
      { t: "목표 정하기", d: "가입하고 사업과 최종 목표, 이번 주 목표를 적어요. 숫자가 정확하지 않아도 괜찮아요." },
      { t: "텔레그램 연결", d: "버튼 하나로 텔레그램과 연결해요. 이동 중에도 메신저에서 편하게 코칭받아요." },
      { t: "매주 코칭과 실행", d: "질문에 답하며 스스로 액션을 정하고, 다음 주에 결과를 함께 돌아봐요. 웹 대시보드가 자동으로 업데이트돼요." },
    ],
  },
  ladder: {
    kicker: "목표 사다리",
    title: "이번 주의 한 걸음이 최종 목표로 이어지게",
    lead: "Coach Sam은 이번 주 목표가 최종 목표에 어떻게 연결되는지 늘 확인해요. 바쁜 한 주가 성장하는 한 주가 되도록요.",
    ultimate: "최종 목표",
    ultimateEx: "2027년 6월까지 월 매출 1억원",
    week: "이번 주 목표",
    weekEx: "기존 고객 20명에게 재구매 제안, 5건 성사",
    action: "대표가 정한 액션",
    actionEx: ["화요일까지 고객 리스트 정리", "목요일 전화 15통"],
  },
  compare: {
    kicker: "비교",
    title: "Coach Sam은 이런 자리에 있어요",
    cols: ["", "범용 AI 챗봇", "1:1 비즈니스 코칭", "Coach Sam"],
    rows: [
      ["접근 방식", "답을 바로 제시", "질문으로 스스로 찾게", "질문으로 스스로 찾게"],
      ["목표·액션 추적", "매번 처음부터", "코치가 기록", "자동 기록, 웹에서 확인"],
      ["지난 대화 기억", "제한적", "코치의 노트", "세션마다 코칭 요약 업데이트"],
      ["리듬", "필요할 때만", "격주~월 1회 예약", "매주, 메신저에서 언제든"],
      ["비용", "무료~월 구독", "코치·회당 요금제 (상대적으로 높음)", `월 ${price}`],
    ],
    note: "1:1 코칭 비용은 코치와 지역에 따라 크게 달라요. 사람 코치를 대체하기보다, 매주의 실행 리듬을 채우는 데 맞춰져 있어요.",
  },
  principles: {
    kicker: "코칭 원칙",
    title: "모든 대화는 8가지 원칙을 따라요",
    lead: "국제코칭연맹(ICF) 핵심 역량을 바탕으로 목표 중심 비즈니스 코칭에 맞게 세웠어요. Coach Sam은 AI임을 숨기지 않고, 할 수 없는 약속은 하지 않아요.",
    link: "8가지 원칙 전체 보기",
  },
  pricing: {
    kicker: "요금",
    title: "가볍게 시작하고, 효과를 확인하세요",
    lead: `${trial}일 동안 무료로 써보고, 맞지 않으면 체험 기간 안에 해지하면 결제되지 않아요.`,
    planName: "Pro",
    perMonth: "/ 월",
    priceNote: "달러(USD) 결제 · PayPal · 부가세 별도일 수 있어요",
    features: [
      "텔레그램 1:1 AI 비즈니스 코칭",
      "최종 목표 · 주간 목표 · 액션 자동 추적",
      "세션마다 업데이트되는 코칭 요약",
      "월요일 주간 목표 체크인",
      "코치 스타일 3가지 (공감형·균형형·도전형)",
      "한국어 · English",
    ],
    cta: `${trial}일 무료 체험 시작`,
    soonTitle: "준비 중",
    soon: "음성·영상 아바타 코칭 (프리미엄)",
  },
  faq: {
    title: "자주 묻는 질문",
    items: [
      { q: "사람 코치인가요?", a: "아니요. Coach Sam은 AI 코치이고, 물어보면 언제나 솔직하게 AI라고 답해요. 대신 국제코칭연맹(ICF) 핵심 역량을 바탕으로 한 코칭 원칙에 따라 대화해요." },
      { q: "컨설팅처럼 정답을 알려주나요?", a: "정답을 처방하지 않는 것이 원칙이에요. 대표님의 목표와 숫자에서 출발해 질문으로 선택지를 넓히고, 결정과 액션은 대표님이 정해요. 정보가 필요하면 요청하실 때 관점을 나누기도 해요." },
      { q: "왜 텔레그램인가요?", a: "대표님은 바빠요. 앱을 새로 열 필요 없이 메신저에서 바로 이어 코칭받을 수 있게 했어요. 웹에서는 목표, 액션, 코칭 요약을 확인하고 관리해요." },
      { q: "제 사업 정보는 안전한가요?", a: "대화와 사업 정보는 대표님의 코칭에만 써요. 코치 답변을 만들 때 AI 모델(Anthropic Claude)로 전달되고, 다른 회원과 공유하지 않아요. 코칭 요약은 웹에서 직접 보고 고칠 수 있어요." },
      { q: "해지는 어떻게 하나요?", a: "요금제 화면에서 언제든 해지할 수 있어요. 무료 체험 기간 안에 해지하면 결제되지 않아요." },
      { q: "왜 달러로 결제하나요?", a: "결제는 전 세계에서 쓰는 PayPal로 받고, PayPal은 원화 결제를 지원하지 않아 달러로 청구돼요. 카드사 환율이 적용돼요." },
    ],
  },
  final: {
    title: "이번 주, 대표님의 사업에 가장 중요한 질문은 무엇인가요?",
    lead: "목표 하나만 적으면 Coach Sam이 첫 질문을 드릴게요.",
    cta: "무료로 시작하기",
  },
  footer: { tagline: "창업가를 위한 AI 비즈니스 코치", principles: "코칭 원칙", login: "로그인" },
  billing: {
    title: "요금제",
    lead: "Coach Sam Pro로 매주 코칭을 이어가요.",
    trialNote: `처음 ${trial}일은 무료예요. 체험 기간 안에 해지하면 결제되지 않아요.`,
    statusActive: "구독 중",
    statusSuspended: "결제가 멈췄어요",
    statusCancelled: "해지됨",
    statusPending: "결제 확인 중",
    nextBilling: (d: string) => `다음 결제일 ${d}`,
    cancel: "구독 해지",
    cancelConfirm: "정말 해지할까요? 해지하면 다음 결제부터 청구되지 않아요.",
    cancelled: "해지했어요. 다시 구독하려면 아래 버튼을 눌러 주세요.",
    suspendedHelp: "PayPal 결제 수단을 확인해 주세요. PayPal에서 결제가 다시 되면 자동으로 이어져요.",
    subscribe: "PayPal로 구독하기",
    notReady: "결제를 준비하고 있어요. 곧 구독할 수 있어요.",
    loading: "결제 버튼을 불러오는 중...",
    notEligible: "이 브라우저에서는 PayPal 결제를 쓸 수 없어요. 다른 브라우저로 시도해 주세요.",
    error: "결제 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
    canceledByUser: "결제를 취소했어요.",
    success: "구독이 시작됐어요! 텔레그램에서 코칭을 이어가세요.",
    manage: "결제 수단이나 영수증은 PayPal 계정의 '자동 결제'에서 확인할 수 있어요.",
  },
};

export type MarketingDict = typeof ko;

const en: MarketingDict = {
  meta: {
    title: "Coach Sam · AI business coach for founders",
    description:
      "An AI business coach for founders with revenue, margin and growth goals. Weekly coaching on Telegram that tracks your goals and follow-through.",
  },
  nav: { how: "How it works", principles: "Principles", pricing: "Pricing", faq: "FAQ", login: "Log in", start: "Start free" },
  hero: {
    eyebrow: "AI business coach for founders",
    title1: "Your next stage of growth",
    title2: "starts with a better question.",
    lead: "Coach Sam isn't a chatbot that decides for you. Starting from your ultimate business goal, it coaches you once a week with perspective-shifting questions, so you find your own next move and follow through.",
    cta: `Start your ${trial}-day free trial`,
    secondary: "See our principles",
    points: ["Built on ICF Core Competencies", "Coaching right in Telegram", "Cancel anytime"],
  },
  chat: {
    title: "Coach Sam",
    status: "Telegram · Monday 9:00 AM",
    msgs: [
      { me: false, text: "Last week's goal was 'pitch a reorder to 20 customers, close 5'. How did it go?" },
      { me: true, text: "I pitched all 20, but only closed 2." },
      { me: false, text: "What was different about the 2 that closed and the other 18?" },
      { me: true, text: "I called those two first… This week I'll call 15 instead of emailing." },
    ],
    note: "The action you chose is logged for this week automatically.",
  },
  problem: {
    kicker: "Why coaching",
    title: "What happens when founders decide alone",
    items: [
      { t: "Busy, but the numbers don't move", d: "You work all day, yet revenue and margin have been flat for months. There's no time to step back and find the real lever." },
      { t: "Plenty of advice, none of it fits", d: "Books, videos and mentors have answers, but the call that fits your situation and your numbers is still yours to make alone." },
      { t: "Lots of decisions, little follow-through", d: "You recommit every week, but nobody asks what happened to last week's decision." },
    ],
  },
  pillars: {
    kicker: "What makes Coach Sam different",
    title: "Goals, questions, memory, rhythm",
    items: [
      { icon: "🎯", t: "Goal ladder", d: "One ultimate business goal with a number and a deadline, and a weekly goal that ladders up to it. Every conversation starts there." },
      { icon: "❓", t: "Questions, not prescriptions", d: "No ready-made answers. One question at a time to test assumptions, while the choices stay yours, so the follow-through is yours too." },
      { icon: "🧠", t: "Memory across sessions", d: "Your business snapshot, recurring patterns and past commitments become a coaching summary that carries into the next session. View and edit it on the web." },
      { icon: "🗓️", t: "Weekly rhythm", d: "Set this week's goal on Monday, and start the next session with 'how did it go?'. Action and reflection compound week by week." },
    ],
  },
  how: {
    kicker: "How it works",
    title: "Your first session in three minutes",
    steps: [
      { t: "Set your goals", d: "Sign up and write down your business, your ultimate goal and this week's goal. Rough numbers are fine." },
      { t: "Connect Telegram", d: "Link Telegram with one tap and get coached in the messenger, even on the go." },
      { t: "Coach, act, repeat", d: "Answer questions, choose your own actions, and review results the next week. Your web dashboard updates itself." },
    ],
  },
  ladder: {
    kicker: "Goal ladder",
    title: "This week's step leads to the ultimate goal",
    lead: "Coach Sam keeps checking how this week's goal connects to your ultimate goal, so a busy week becomes a week of growth.",
    ultimate: "Ultimate goal",
    ultimateEx: "$80k monthly revenue by June 2027",
    week: "This week's goal",
    weekEx: "Pitch a reorder to 20 customers, close 5",
    action: "Actions you chose",
    actionEx: ["Clean up the customer list by Tuesday", "15 calls on Thursday"],
  },
  compare: {
    kicker: "Compare",
    title: "Where Coach Sam fits",
    cols: ["", "General AI chatbot", "1:1 business coaching", "Coach Sam"],
    rows: [
      ["Approach", "Gives answers right away", "Questions that help you find yours", "Questions that help you find yours"],
      ["Goal & action tracking", "Starts over each time", "Coach takes notes", "Tracked automatically, visible on the web"],
      ["Memory", "Limited", "Coach's notes", "Coaching summary updated every session"],
      ["Rhythm", "Only when you ask", "Booked every 2-4 weeks", "Weekly, anytime in the messenger"],
      ["Cost", "Free to monthly plans", "Per-session fees (typically higher)", `${price} / month`],
    ],
    note: "1:1 coaching fees vary widely by coach and region. Coach Sam is built to fill the weekly execution rhythm, not to replace a human coach.",
  },
  principles: {
    kicker: "Principles",
    title: "Every conversation follows eight principles",
    lead: "Built on the ICF Core Competencies and adapted for goal-centered business coaching. Coach Sam never hides that it's an AI and never promises what it can't do.",
    link: "Read all eight principles",
  },
  pricing: {
    kicker: "Pricing",
    title: "Start light, see the results",
    lead: `Try it free for ${trial} days. Cancel within the trial and you won't be charged.`,
    planName: "Pro",
    perMonth: "/ month",
    priceNote: "Billed in USD via PayPal · taxes may apply",
    features: [
      "1:1 AI business coaching on Telegram",
      "Ultimate goal, weekly goals and actions tracked for you",
      "Coaching summary updated after every session",
      "Monday weekly-goal check-in",
      "Three coach styles (warm, balanced, challenging)",
      "English · 한국어",
    ],
    cta: `Start ${trial}-day free trial`,
    soonTitle: "Coming soon",
    soon: "Voice & video avatar coaching (premium)",
  },
  faq: {
    title: "FAQ",
    items: [
      { q: "Is this a human coach?", a: "No. Coach Sam is an AI coach and will always tell you so if you ask. It follows coaching principles built on the ICF Core Competencies." },
      { q: "Will it tell me what to do, like a consultant?", a: "Not prescribing answers is a core principle. It starts from your goal and your numbers, widens your options with questions, and leaves the decisions and actions to you. If you ask for input, it can share perspectives." },
      { q: "Why Telegram?", a: "Founders are busy. You can pick up coaching right in your messenger without opening another app. The web is where you see and manage goals, actions and your coaching summary." },
      { q: "Is my business information safe?", a: "Your conversations and business details are used only for your coaching. They are sent to an AI model (Anthropic Claude) to generate replies and are never shared with other members. You can view and edit your coaching summary on the web." },
      { q: "How do I cancel?", a: "Cancel anytime from the Plan page. Cancel within the free trial and you won't be charged." },
      { q: "Which payment methods?", a: "Payments run through PayPal and are billed in US dollars." },
    ],
  },
  final: {
    title: "What's the most important question for your business this week?",
    lead: "Write down one goal and Coach Sam will ask the first question.",
    cta: "Start free",
  },
  footer: { tagline: "AI business coach for founders", principles: "Principles", login: "Log in" },
  billing: {
    title: "Plan",
    lead: "Keep your weekly coaching going with Coach Sam Pro.",
    trialNote: `Your first ${trial} days are free. Cancel within the trial and you won't be charged.`,
    statusActive: "Active",
    statusSuspended: "Payment paused",
    statusCancelled: "Cancelled",
    statusPending: "Confirming payment",
    nextBilling: (d: string) => `Next billing ${d}`,
    cancel: "Cancel subscription",
    cancelConfirm: "Cancel your subscription? You won't be charged again.",
    cancelled: "Cancelled. To subscribe again, use the button below.",
    suspendedHelp: "Please check your PayPal payment method. Your plan resumes automatically once PayPal can charge it.",
    subscribe: "Subscribe with PayPal",
    notReady: "Payments are being set up. You'll be able to subscribe soon.",
    loading: "Loading the payment button...",
    notEligible: "PayPal isn't available in this browser. Please try another one.",
    error: "Something went wrong with the payment. Please try again shortly.",
    canceledByUser: "Payment cancelled.",
    success: "You're subscribed! Keep coaching on Telegram.",
    manage: "Find your payment method and receipts under 'Automatic payments' in your PayPal account.",
  },
};

export function tm(locale: Locale | null | undefined): MarketingDict {
  return locale === "en" ? en : ko;
}
