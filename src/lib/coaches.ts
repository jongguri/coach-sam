import type { CoachStyle, Locale } from "@/lib/types";

/** 플랜이 다루는 방향. 4가지 플랜은 이 방향마다 하나씩 만들어요. */
export const TRACKS = ["growth", "profit", "customer", "systems"] as const;
export type Track = (typeof TRACKS)[number];

type L = Record<Locale, string>;

/**
 * 실제 사람 코치의 AI 분신.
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
  /** 한 줄 코칭 스타일 설명 */
  styleLine: L;
  /** 코칭 대화의 말투·강도 (src/lib/coach/styles.ts) */
  style: CoachStyle;
  /** 이 코치에게 배정할 플랜 방향 */
  tracks: Track[];
  /** 음성 콜 목소리 (ElevenLabs voice_id). 없으면 에이전트 기본 목소리 */
  voiceId?: string;
};

/** 코치 명단. 비어 있으면 플랜만 고르고 기본 Coach Sam 으로 이어져요. */
export const COACHES: Coach[] = [];

export function findCoach(id: string | null | undefined): Coach | null {
  return COACHES.find((c) => c.id === id) ?? null;
}

/** 고른 플랜 방향에 맞는 코치. 그 방향을 맡은 코치가 없으면 명단의 첫 코치. */
export function coachForTrack(track: Track): Coach | null {
  return COACHES.find((c) => c.tracks.includes(track)) ?? COACHES[0] ?? null;
}
