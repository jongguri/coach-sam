import Anthropic from "@anthropic-ai/sdk";

// 기본 모델: Claude Opus 5.5. 필요하면 COACH_MODEL 환경변수로 바꿀 수 있어요.
export const COACH_MODEL = process.env.COACH_MODEL ?? "claude-opus-5-5";

let client: Anthropic | null = null;

/** ANTHROPIC_API_KEY 환경변수를 읽는 클라이언트. 빌드 시점이 아니라 첫 요청 때 만듭니다. */
export function getAnthropic() {
  client ??= new Anthropic();
  return client;
}
