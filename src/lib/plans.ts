import { z } from "zod";
import { parseJson } from "@/lib/coach/anthropic";
import { analysisLines, readAnalysis } from "@/lib/business-lookup";
import { METHOD_IDS, METHODS, methodCatalog, type MethodId } from "@/lib/methods";
import { gapLines, revenueGap } from "@/lib/money";
import type { Track } from "@/lib/coaches";
import type { GoalLadder } from "@/lib/goals";
import type { Locale, Profile } from "@/lib/types";

/**
 * 온보딩 뒤 보여주는 "목표에 닿는 4가지 방법론".
 * 각 방법론마다 대표가 멈춰서 생각하게 되는 가장 중요한 질문 하나를 붙이고, 대표는 가장 와닿는 질문을 골라요.
 * 고른 질문이 코치와의 첫 대화의 출발점이 돼요.
 */
export const PlanSchema = z.object({
  method: z.enum(METHOD_IDS),
  /** 이 사업에 맞춘 방법론 이름 */
  title: z.string(),
  /** 이 길에서 가장 중요한 질문 하나 */
  question: z.string(),
  /** 이 길이 목표 격차를 어떻게 메우는지 한 줄 */
  why: z.string(),
  /** 이번 주 첫 행동 한 줄 */
  firstMove: z.string(),
});
export type Plan = z.infer<typeof PlanSchema>;

export const PlanSetSchema = z.object({
  /** 목표와 현재 사이 핵심 진단 한 문장 */
  diagnosis: z.string(),
  plans: z.array(PlanSchema),
});
export type PlanSet = z.infer<typeof PlanSetSchema>;

const SYSTEM = `당신은 FounderCoach 의 수석 비즈니스 코치입니다. 대표가 적은 최종 사업 목표에 닿는 서로 다른 방법론 4가지를 고르고, 각 방법론마다 대표가 반드시 답해야 할 가장 중요한 질문 하나를 만듭니다. 대표는 4개의 질문 중 가장 와닿는 하나를 골라 코치와 첫 대화를 시작합니다.

# 먼저 머릿속으로 할 일 (출력하지 않음)
1. 이 사업의 매출 공식을 세웁니다. 예: 크레딧 충전형 = 유료 사용자 수 × 1인당 충전액 × 충전 빈도. 매장 = 객수 × 객단가 × 회전 × 매장 수. B2B = 고객사 수 × 계약 금액 × 유지율.
2. 목표 격차를 봅니다. "숫자 계산"이 주어지면 그 값만 씁니다(직접 다시 계산하지 않음). 격차가 10배 이하면 지금 공식의 변수를 키우는 길이 현실적이고, 100배 이상이면 지금 방식을 조금 키워서는 닿을 수 없으므로 공식 자체(고객 크기, 시장, 사업 구조)를 바꾸는 길이 최소 2개 들어가야 합니다.
3. 방법론 목록에서 이 사업에 가장 그럴듯한 4개를 고릅니다. 4개는 매출 공식에서 움직이는 주 변수나 성장 엔진이 서로 달라야 합니다. 같은 변수를 다른 말로 바꾼 두 개를 넣지 않습니다. 하나는 지금 당장의 병목을 겨냥하고, 하나는 목표 규모에 닿을 만큼 과감해야 합니다.
4. 각 방법론에서 "이것이 거짓이면 이 길 전체가 무너지는 가정"을 찾습니다. 질문은 그 가정을 정면으로 묻습니다.

# 질문 기준 (가장 중요)
- 짧게. 핵심만. 한국어 25자 이내 / 영어 9단어 이내. 휴대폰 카드에서 두 줄을 넘지 않아야 합니다.
- 한 문장, 한 가지만 묻습니다. "~이고, 왜 ~?", "and why", "and what" 처럼 두 질문을 붙이지 않습니다. 앞에 조건·설명을 길게 달지 않습니다.
- 무엇/누가/어떤/왜/얼마 로 묻는 열린 질문. 예/아니오 질문 금지.
- 이 사업에서만 나올 질문이어야 합니다(고객군, 제품, 수익 모델 중 하나를 짧게 담음). 회사 이름은 넣지 않습니다.
- 대표만 답할 수 있어야 합니다. 검색하면 나오는 답, 교과서 답이 있는 질문은 실패입니다.
- 조언을 질문 모양으로 감추지 않습니다("~해보면 어떨까요?" 금지).
- 읽는 순간 대표가 멈추게 만드는 질문. 불편하더라도 핵심을 찌릅니다.
- 쉬운 말. 전문용어(LTV, CAC, NRR, PLG, ICP 등) 금지.
- 숫자는 주어진 숫자만 씁니다. 질문 안에 임의의 금액·비율을 만들어 넣지 않습니다.
- 4개 질문은 서로 다른 가정을 묻습니다. 한 가지 답으로 두 질문이 함께 풀리면 실패입니다.

나쁜 질문 예: "고객을 늘리려면 어떻게 해야 할까요?"(누구에게나 같음), "가격을 올려보면 어떨까요?"(조언), "가장 많이 쓰는 회사는 어디이고, 그 회사의 누가 왜 돈을 낼까요?"(길고 두 질문)
좋은 질문 예 (다른 사업, 형식만 참고): 반찬가게 "단골이 굳이 여기 오는 이유는?", 회계 SaaS "해지한 고객은 대신 무엇을 쓰나요?", 1인 컨설팅 "대표님 없이도 팔리는 건 뭔가요?", 영어 "Why do repeat buyers come back?"

# 나머지 항목
- diagnosis: 핵심 진단 한 문장, 한국어 35자 이내 / 영어 14단어 이내. 군더더기 없이. 숫자 계산이 있으면 배수를 담고, 그 격차가 뜻하는 바를 솔직하게 말합니다. 숫자가 없으면 숫자를 만들지 말고 사업 구조에서 보이는 병목을 말합니다.
- title: 이 사업에 맞춘 방법론 이름. 한국어 10자 이내 / 영어 3단어 이내. 방법론 목록의 이름을 그대로 쓰지 말고 이 사업의 말로 바꿉니다(예: "기업 영상팀으로 이동").
- why: 이 길이 매출 공식의 어느 변수를 몇 배 수준으로 움직여 격차를 메우는지 한 줄. 한국어 30자 이내 / 영어 11단어 이내.
- firstMove: 이번 주 안에 할 수 있는, 질문의 답을 확인하는 행동 한 줄. 한국어 25자 이내 / 영어 9단어 이내.

# 지켜야 할 것
- 주어진 사업 정보와 숫자만 근거로 씁니다. 모르는 숫자·사실·사례·인용을 지어내지 않습니다. 결과를 약속하지 않습니다.
- plans 는 정확히 4개, method 는 서로 달라야 합니다.
- 답할 언어로만 씁니다. 방법론 목록이 한국어여도 영어로 답하라고 하면 모두 영어로 씁니다.

# 방법론 목록 (method 는 이 id 중에서)
${methodCatalog()}`;

export function planInput(profile: Profile, ladder: GoalLadder, locale: Locale, now = new Date()) {
  const u = ladder.ultimate;
  const current = u?.current_value || profile.monthly_revenue;
  const gap = revenueGap(current, u?.target_value || u?.title, u?.deadline, now);
  const lines = [
    `답할 언어: ${locale === "en" ? "English" : "한국어"}`,
    `오늘: ${now.toISOString().slice(0, 10)}`,
    `\n# 사업`,
    `회사/브랜드: ${profile.business_name ?? "(모름)"}`,
    `하는 일: ${profile.industry ?? "(모름)"}`,
    ...analysisLines(readAnalysis(profile.business_analysis)),
    profile.business_stage ? `사업 단계: ${profile.business_stage}` : "",
    profile.monthly_revenue ? `현재 월 매출(대표 입력): ${profile.monthly_revenue}` : "",
    profile.margin ? `마진: ${profile.margin}` : "",
    profile.team_size ? `팀 규모: ${profile.team_size}` : "",
    profile.biggest_challenge ? `대표가 꼽은 가장 큰 고민: ${profile.biggest_challenge}` : "",
    `\n# 목표`,
    `최종 사업 목표: ${u?.title ?? ""}`,
    u?.metric ? `지표: ${u.metric}` : "",
    u?.current_value ? `현재: ${u.current_value}` : "",
    u?.target_value ? `목표: ${u.target_value}` : "",
    u?.deadline ? `기한: ${u.deadline}` : "",
    ladder.thisWeek ? `이번 주 목표: ${ladder.thisWeek.title}${ladder.thisWeek.target_value ? ` (${ladder.thisWeek.target_value})` : ""}` : "",
  ];
  const g = gapLines(gap);
  if (g.length) lines.push(`\n# 숫자 계산 (코드가 계산한 값, 그대로 사용)`, ...g.map((l) => `- ${l}`));
  return lines.filter(Boolean).join("\n");
}

/** 목표를 보고 4가지 방법론과 질문을 만듭니다(실제 서비스 운영용 Claude 호출). */
export async function generatePlans(profile: Profile, ladder: GoalLadder, locale: Locale): Promise<PlanSet | null> {
  const out = await parseJson(PlanSetSchema, { system: SYSTEM, input: planInput(profile, ladder, locale), maxTokens: 8000, effort: "medium" });
  if (!out) return null;
  const seen = new Set<MethodId>();
  const plans = out.plans.filter((p) => (seen.has(p.method) ? false : (seen.add(p.method), true))).slice(0, 4);
  return plans.length === 4 && out.diagnosis.trim() ? { diagnosis: out.diagnosis.trim(), plans } : null;
}

export function isPlan(v: unknown): v is Plan {
  return PlanSchema.safeParse(v).success;
}

/** profiles.plan_options 에 저장된 값을 읽어요. 예전 형식(배열)은 버리고 새로 만들게 해요. */
export function readPlanSet(v: unknown): PlanSet | null {
  const r = PlanSetSchema.safeParse(v);
  if (!r.success || r.data.plans.length !== 4) return null;
  // 짧은 질문 규칙 이전에 만든 긴 질문 세트는 버리고 새로 만들어요.
  if (r.data.plans.some((p) => p.question.length > 70)) return null;
  return r.data;
}

export function planTrack(p: Plan): Track {
  return METHODS[p.method].track;
}
