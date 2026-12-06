import Anthropic from "@anthropic-ai/sdk";

// ANTHROPIC_API_KEY 환경변수를 자동으로 읽습니다.
export const anthropic = new Anthropic();

// 기본 모델: Claude Opus 5.5. 필요하면 COACH_MODEL 환경변수로 바꿀 수 있어요.
export const COACH_MODEL = process.env.COACH_MODEL ?? "claude-opus-5-5";
