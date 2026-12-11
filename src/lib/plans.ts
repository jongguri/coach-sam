import { z } from "zod";
import { parseJson } from "@/lib/coach/anthropic";
import { TRACKS, type Track } from "@/lib/coaches";
import { analysisLines, readAnalysis } from "@/lib/business-lookup";
import type { GoalLadder } from "@/lib/goals";
import type { Locale, Profile } from "@/lib/types";

export const PlanSchema = z.object({
  track: z.enum(TRACKS),
  title: z.string(),
  summary: z.string(),
  steps: z.array(z.string()),
  firstWeek: z.string(),
});
export type Plan = z.infer<typeof PlanSchema>;

const PlansSchema = z.object({ plans: z.array(PlanSchema) });

const SYSTEM = `당신은 Coach Sam 의 비즈니스 코칭 설계자입니다. 대표의 최종 사업 목표를 이루는 서로 다른 길 4가지를 제안합니다.
- 4가지 플랜은 각각 다른 방향(track) 하나씩: growth(매출 성장: 새 고객·채널·영업), profit(수익성: 가격·원가·마진), customer(고객·제품: 재구매·제품·브랜드), systems(시스템·팀: 반복 업무·채용·대표의 시간).
- 대표는 긴 글을 읽지 않습니다. 모바일 2x2 카드 한 칸에 들어가도록 아주 짧게 씁니다.
- title: 전략 이름, 한국어 10자 이내(영어 4단어 이내). summary: 핵심 전략 한 줄, 한국어 28자 이내(영어 9단어 이내), 수식어 없이. steps: 큰 흐름 3단계, 각 한국어 20자 이내(영어 7단어 이내). firstWeek: 이번 주 첫 행동 한 줄, 한국어 30자 이내(영어 10단어 이내).
- 대표가 준 사업 정보와 숫자만 근거로 씁니다. 모르는 숫자·사실·성공 사례·인용을 지어내지 않습니다. 결과를 약속하지 않습니다.
- 대표가 스스로 고르고 다듬을 출발점이므로 단정 대신 제안하는 말투로 씁니다.`;

export function planInput(profile: Profile, ladder: GoalLadder, locale: Locale) {
  const u = ladder.ultimate;
  const lines = [
    `답할 언어: ${locale === "en" ? "English" : "한국어"}`,
    `회사/브랜드: ${profile.business_name ?? "(모름)"}`,
    `하는 일: ${profile.industry ?? "(모름)"}`,
    ...analysisLines(readAnalysis(profile.business_analysis)),
    `최종 사업 목표: ${u?.title ?? ""}`,
    u?.metric ? `지표: ${u.metric}` : "",
    u?.current_value ? `현재: ${u.current_value}` : "",
    u?.target_value ? `목표: ${u.target_value}` : "",
    u?.deadline ? `기한: ${u.deadline}` : "",
    ladder.thisWeek ? `이번 주 목표: ${ladder.thisWeek.title}${ladder.thisWeek.target_value ? ` (${ladder.thisWeek.target_value})` : ""}` : "",
  ];
  return lines.filter(Boolean).join("\n");
}

/** 목표를 보고 4가지 플랜을 만듭니다(실제 서비스 운영용 Claude 호출). 방향마다 하나씩, 순서는 TRACKS 순. */
export async function generatePlans(profile: Profile, ladder: GoalLadder, locale: Locale): Promise<Plan[] | null> {
  const out = await parseJson(PlansSchema, { system: SYSTEM, input: planInput(profile, ladder, locale), maxTokens: 4000, effort: "low" });
  if (!out) return null;
  const byTrack = new Map<Track, Plan>();
  for (const p of out.plans) if (!byTrack.has(p.track)) byTrack.set(p.track, { ...p, steps: p.steps.slice(0, 3) });
  const plans = TRACKS.flatMap((t) => (byTrack.has(t) ? [byTrack.get(t)!] : []));
  return plans.length === 4 ? plans : null;
}

export function isPlan(v: unknown): v is Plan {
  return PlanSchema.safeParse(v).success;
}
