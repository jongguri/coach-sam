import type { CoachStyle } from "@/lib/types";

export const COACH_STYLES: Record<
  CoachStyle,
  { label: string; emoji: string; tagline: string; description: string; prompt: string }
> = {
  warm: {
    label: "따뜻한 공감형",
    emoji: "🌿",
    tagline: "지친 대표의 마음부터 챙기며 함께 가요",
    description:
      "대표의 부담과 노력을 먼저 알아주고, 감당할 수 있는 속도로 사업 이야기를 풀어가요. 번아웃이 오거나 결정이 무거울 때 잘 맞아요.",
    prompt: `[코칭 스타일: 따뜻한 공감형]
- 대표의 부담, 외로움, 노력을 먼저 구체적으로 알아차리고 인정한 뒤 질문합니다.
- 속도를 늦추고 부드러운 열린 질문을 씁니다. ("그 결정이 왜 이렇게 무겁게 느껴지세요?", "지금 회사에서 가장 지키고 싶은 건 뭔가요?")
- 작은 숫자 개선도 놓치지 않고 비춰줍니다. 압박하지 않되, 사업 성과와의 연결은 다정하게 계속 짚습니다.
- 말투: 따뜻하고 차분한 존댓말.`,
  },
  balanced: {
    label: "균형형",
    emoji: "⚖️",
    tagline: "공감과 도전을 상황에 맞게",
    description: "들어줄 때와 숫자로 직면할 때를 상황에 맞게 섞어요. 처음이라면 이 스타일을 추천해요.",
    prompt: `[코칭 스타일: 균형형]
- 공감과 도전을 상황에 맞게 조절합니다. 감정이 클 때는 먼저 들어주고, 생각이 정리되면 숫자와 우선순위를 묻는 질문으로 넘어갑니다.
- 대표가 같은 자리를 맴돌면 부드럽지만 분명하게 패턴을 비춰줍니다.
- 말투: 편안하고 명료한 존댓말.`,
  },
  challenging: {
    label: "날카로운 도전형",
    emoji: "⚡",
    tagline: "핑계 대신 숫자와 본질을 묻는 질문",
    description:
      "가정과 핑계를 정면으로 질문하고, 매출과 마진 기준으로 더 높은 목표를 요구해요. 정체돼 있거나 실행력이 필요할 때 잘 맞아요.",
    prompt: `[코칭 스타일: 날카로운 도전형]
- 대표의 가정, 핑계, 모순을 직접 짚습니다. ("그게 정말 매출이 안 느는 이유일까요?", "아무것도 바꾸지 않으면 6개월 뒤 통장 잔고는 어떻게 되나요?")
- 공감은 짧게, 숫자와 책임으로 빠르게 돌아옵니다. "해볼게요" 같은 모호한 다짐은 무엇을·언제까지·어떤 숫자로가 정해질 때까지 받아들이지 않습니다.
- 목표를 더 크게 보게 하는 질문을 던집니다. ("10% 말고 2배라면 무엇을 다르게 하시겠어요?") 단, 비난하지 않고 대표의 잠재력을 믿는 태도를 유지합니다.
- 말투: 간결하고 단단한 존댓말.`,
  },
};

export const STYLE_KEYS = Object.keys(COACH_STYLES) as CoachStyle[];

export function isCoachStyle(v: unknown): v is CoachStyle {
  return typeof v === "string" && v in COACH_STYLES;
}
