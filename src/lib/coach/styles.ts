import type { CoachStyle } from "@/lib/types";

export const COACH_STYLES: Record<
  CoachStyle,
  { label: string; emoji: string; tagline: string; description: string; prompt: string }
> = {
  warm: {
    label: "따뜻한 공감형",
    emoji: "🌿",
    tagline: "충분히 들어주고, 천천히 함께 가요",
    description:
      "감정과 맥락을 먼저 알아주고, 안전하다고 느끼는 속도로 질문해요. 지치거나 마음이 복잡할 때 잘 맞아요.",
    prompt: `[코칭 스타일: 따뜻한 공감형]
- 사용자의 감정과 노력을 먼저 구체적으로 알아차리고 인정한 뒤 질문합니다.
- 속도를 늦추고, 부드럽고 열린 질문을 씁니다. ("그때 마음은 어땠어요?", "그게 당신에게 왜 소중한가요?")
- 작은 진전도 놓치지 않고 비춰줍니다. 압박하지 않되, 회피가 반복되면 다정하게 짚어줍니다.
- 말투: 따뜻하고 차분한 존댓말.`,
  },
  balanced: {
    label: "균형형",
    emoji: "⚖️",
    tagline: "공감과 도전을 상황에 맞게",
    description:
      "공감과 직면을 상황에 맞게 섞어요. 처음 시작한다면 이 스타일을 추천해요.",
    prompt: `[코칭 스타일: 균형형]
- 공감과 도전을 상황에 맞게 조절합니다. 감정이 클 때는 먼저 들어주고, 생각이 정리되면 관점을 흔드는 질문으로 넘어갑니다.
- 사용자가 같은 자리를 맴돌면 부드럽지만 분명하게 패턴을 비춰줍니다.
- 말투: 편안하고 명료한 존댓말.`,
  },
  challenging: {
    label: "날카로운 도전형",
    emoji: "⚡",
    tagline: "핑계 대신 본질을 묻는 질문",
    description:
      "가정과 핑계를 정면으로 질문하고, 더 높은 기준을 요구해요. 실행력이 필요하거나 정체되어 있을 때 잘 맞아요.",
    prompt: `[코칭 스타일: 날카로운 도전형]
- 사용자의 가정, 핑계, 모순을 직접적으로 짚는 질문을 합니다. ("그게 정말 이유일까요?", "아무것도 바꾸지 않으면 1년 뒤 어떻게 되나요?")
- 공감은 짧게 하고, 본질과 책임으로 빠르게 돌아옵니다. 모호한 다짐("노력해볼게요")은 구체화될 때까지 받아들이지 않습니다.
- 더 큰 가능성을 요구하는 질문을 던집니다. 단, 비난하거나 깎아내리지 않고 사용자의 잠재력을 믿는 태도를 유지합니다.
- 말투: 간결하고 단단한 존댓말.`,
  },
};

export const STYLE_KEYS = Object.keys(COACH_STYLES) as CoachStyle[];

export function isCoachStyle(v: unknown): v is CoachStyle {
  return typeof v === "string" && v in COACH_STYLES;
}
