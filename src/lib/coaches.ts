import type { CoachStyle, Locale } from "@/lib/types";

/** 플랜이 다루는 방향. 4가지 플랜은 이 방향마다 하나씩 만들어요. */
export const TRACKS = ["growth", "profit", "customer", "systems"] as const;
export type Track = (typeof TRACKS)[number];

type L = Record<Locale, string>;

/**
 * 실제 사람 코치의 AI 분신. FounderCoach 유튜브 채널을 함께 진행하는 두 코치(Sam, Jun)예요.
 * 이름·사진·경력은 코치 본인이 준 사실과 본인 동의가 있을 때만 넣어요. 지어낸 경력은 절대 넣지 않아요.
 * 사진은 public/coaches/ 에 두고, 콜은 코치의 AI 분신이 진행한다고 화면에 늘 밝혀요.
 */
export type Coach = {
  id: string;
  name: L;
  /** public/ 아래 경로, 예: /coaches/sam.jpg */
  photo: string;
  /** 경력 2~3줄 (사실만) */
  career: Record<Locale, string[]>;
  /** 한 줄 소개 (사실만, 코치 본인이 정한 스타일이 오면 바꿔요) */
  styleLine: L;
  /** 코칭 대화의 말투·강도 (src/lib/coach/styles.ts). 비워 두면 대표가 고른 스타일을 그대로 써요 */
  style?: CoachStyle;
  /** 음성 콜 목소리: 언어별 ElevenLabs voice_id (코치 본인 목소리로 만든 클론). 없는 언어는 콜을 열지 않아요 */
  voiceId: Partial<Record<Locale, string>>;
  /** 음성 콜 얼굴 영상 (코치 본인 사진으로 만든 Simli face_id). 없으면 사진만 보여줘요 */
  simliFaceId?: string;
};

/** FounderCoach 유튜브 채널 주소. 대표님이 알려주면 넣어요(추측해서 넣지 않아요). 비어 있으면 링크를 숨겨요. */
export const CHANNEL_URL: string | null = null;

const FOUNDERCOACH: Record<Locale, string> = {
  ko: "FounderCoach 유튜브 채널 공동 진행",
  en: "Co-host of the FounderCoach YouTube channel",
};

/** 코치 명단. 대표는 이 중 한 명을 골라 코칭받아요. 첫 코치가 기본값이에요. */
export const COACHES: Coach[] = [
  {
    id: "sam",
    name: { ko: "Sam", en: "Sam" },
    photo: "/coaches/sam.jpg",
    career: {
      ko: ["CPCC 코치 (Co-Active Training Institute 인증)", FOUNDERCOACH.ko],
      en: ["CPCC coach (Co-Active Training Institute)", FOUNDERCOACH.en],
    },
    styleLine: { ko: "FounderCoach의 Sam이 코칭하는 방식을 바탕으로 만든 AI 코치", en: "An AI coach built on how Sam coaches on FounderCoach" },
    // 2026-12-12 대표님이 만든 ElevenLabs 클론 (ko·en)
    voiceId: { ko: "00gZEU1JVikwNgOoENf6", en: "euOa7854LTrM0jQ4jFKq" },
  },
  {
    id: "jun",
    name: { ko: "Jun", en: "Jun" },
    photo: "/coaches/jun.jpg",
    career: {
      ko: ["CPCC 코치 (Co-Active Training Institute 인증)", FOUNDERCOACH.ko],
      en: ["CPCC coach (Co-Active Training Institute)", FOUNDERCOACH.en],
    },
    styleLine: { ko: "FounderCoach의 Jun이 코칭하는 방식을 바탕으로 만든 AI 코치", en: "An AI coach built on how Jun coaches on FounderCoach" },
    // Jun 목소리 클론을 만들면 여기에 넣어요. 그 전에는 Jun과의 음성 콜은 열지 않아요(다른 사람 목소리로 말하지 않게).
    voiceId: {},
  },
];

export function isCoachId(id: unknown): id is string {
  return typeof id === "string" && COACHES.some((c) => c.id === id);
}

/** 고른 코치. 아직 고르기 전이면(또는 명단에서 빠졌으면) 명단의 첫 코치가 맡아요. */
export function findCoach(id: string | null | undefined): Coach | null {
  return COACHES.find((c) => c.id === id) ?? COACHES[0] ?? null;
}

/** 이 언어로 음성 콜을 할 수 있는 코치인지 (코치 본인 목소리가 있을 때만) */
export function coachVoice(coach: Coach | null, locale: Locale): string | null {
  return coach?.voiceId[locale] ?? null;
}
