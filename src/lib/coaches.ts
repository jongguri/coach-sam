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
  /** 사진 아래 붙는 아주 짧은 소개 (styleLine·career 의 사실만 줄여서) */
  headline: L;
  /** 코칭 대화의 말투·강도 (src/lib/coach/styles.ts). 비워 두면 대표가 고른 스타일을 그대로 써요 */
  style?: CoachStyle;
  /** 음성 콜 목소리: 언어별 ElevenLabs voice_id (코치 본인 목소리로 만든 클론). 없는 언어는 콜을 열지 않아요 */
  voiceId: Partial<Record<Locale, string>>;
  /** 음성 콜 얼굴 영상 (코치 본인 사진으로 만든 Simli face_id). 없으면 사진만 보여줘요 */
  simliFaceId?: string;
};

/** FounderCoach 유튜브 채널 주소. 대표님이 알려주면 넣어요(추측해서 넣지 않아요). 비어 있으면 링크를 숨겨요. */
export const CHANNEL_URL: string | null = null;

/** 코치 정보 출처: https://foundercoach.kr (2026-12-15 확인, 2026-12-21 재확인, 대표님이 사용 허락) */
export const COACHES: Coach[] = [
  {
    id: "sam",
    name: { ko: "Sam", en: "Sam" },
    photo: "/coaches/sam.jpg",
    career: {
      ko: [
        "PO, 토스 · CPO, 닥터나우 · CGO, 두어스",
        "CEO & Founder, 부스터즈컴퍼니 · Growth Coach, Bass Ventures",
        // foundercoach.kr 에 "인증 코치"와 "과정 수료"가 함께 있어서(2026-12-21 확인), 두 문구가 모두 뒷받침하는 "과정 수료"만 써요. 인증이 확인되면 바꿔요.
        "CPCC(Co-Active 코칭) 과정 수료",
      ],
      en: [
        "PO at Toss · CPO at Doctornow · CGO at Doers",
        "CEO & Founder of Boosters Company · Growth Coach at Bass Ventures",
        "Completed the CPCC (Co-Active coaching) program",
      ],
    },
    styleLine: {
      ko: "다양한 초기 회사를 직간접적으로 겪은 창업자 출신 그로스 코치",
      en: "A founder turned growth coach who has worked in and alongside many early-stage companies",
    },
    headline: { ko: "창업자 · 그로스 코치", en: "Founder · Growth coach" },
    // 2026-12-12 대표님(Sam)이 만든 ElevenLabs 클론 (ko·en)
    voiceId: { ko: "00gZEU1JVikwNgOoENf6", en: "euOa7854LTrM0jQ4jFKq" },
  },
  {
    id: "jun",
    name: { ko: "Jun", en: "Jun" },
    photo: "/coaches/jun.jpg",
    career: {
      ko: [
        "Co-Founder, Fractalyze · CTO, KODA(한국디지털에셋)",
        "Tech Lead, ShardLab(Hashed) · Head of Engineering, Haechi Labs",
        "CPCC 자격, Co-Active Leadership Program 수료 · 스타트업·중견기업 리더 30곳 이상 500시간 이상 코칭",
      ],
      en: [
        "Co-Founder at Fractalyze · CTO at KODA (Korea Digital Asset)",
        "Tech Lead at ShardLab (Hashed) · Head of Engineering at Haechi Labs",
        "CPCC certified, Co-Active Leadership Program · 500+ hours coaching leaders at 30+ startups and mid-sized companies",
      ],
    },
    styleLine: {
      ko: "창업자·CTO 출신으로 스타트업 리더를 500시간 이상 코칭한 코치",
      en: "A co-founder and CTO by background who has coached startup leaders for 500+ hours",
    },
    headline: { ko: "공동창업자·CTO 경력 · 코칭 500시간+", en: "Co-founder & CTO · 500+ hrs coaching" },
    // ElevenLabs 클론 "FounderCoach Jun (en)" (영어 녹음으로 만듦). 한국어 콜도 같은 목소리로 말해요.
    voiceId: { ko: "Kp1MPhPOsOUzo293Ur3O", en: "Kp1MPhPOsOUzo293Ur3O" },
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
