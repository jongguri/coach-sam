import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

// 기본 모델: Claude Sonnet 5.5 (비용 절감, 2026-12-10). 필요하면 COACH_MODEL 환경변수로 바꿀 수 있어요.
export const COACH_MODEL = process.env.COACH_MODEL ?? "claude-sonnet-5-5";
// 요약·세션 정리·평가 채점도 같은 Sonnet 5.5 를 써요.
export const UTILITY_MODEL = process.env.UTILITY_MODEL ?? "claude-sonnet-5-5";

let client: Anthropic | null = null;

/** ANTHROPIC_API_KEY 환경변수를 읽는 클라이언트. 빌드 시점이 아니라 첫 요청 때 만듭니다. */
export function getAnthropic() {
  client ??= new Anthropic();
  return client;
}


/**
 * 구조화 출력으로 JSON 을 받습니다. API 가 스키마를 거절하면(예: 문법이 너무 큼)
 * 일반 JSON 으로 다시 받아 같은 스키마로 검증해요. 거절(refusal)·실패 시 null.
 */
export async function parseJson<S extends z.ZodType>(
  schema: S,
  p: { system: string; input: string; maxTokens?: number; effort?: "low" | "medium" },
): Promise<z.infer<S> | null> {
  const effort = p.effort ?? "medium";
  const base = {
    model: UTILITY_MODEL,
    max_tokens: p.maxTokens ?? 8000,
    messages: [{ role: "user" as const, content: p.input }],
  };
  try {
    const res = await getAnthropic().messages.parse({
      ...base,
      output_config: { effort, format: zodOutputFormat(schema) },
      system: p.system,
    }, { maxRetries: 4 });
    if (res.stop_reason === "refusal") return null;
    return (res.parsed_output as z.infer<S> | null) ?? null;
  } catch (e) {
    console.error("structured output failed, retrying as plain JSON", e);
  }
  const res = await getAnthropic().messages.create({
    ...base,
    output_config: { effort },
    system: `${p.system}\n\n답은 아래 JSON 스키마를 따르는 JSON 객체 하나만, 다른 글 없이 씁니다.\n${JSON.stringify(z.toJSONSchema(schema))}`,
  }, { maxRetries: 4 });
  const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  try {
    const parsed = schema.safeParse(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
