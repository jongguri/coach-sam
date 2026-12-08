import { timingSafeEqual } from "node:crypto";

/** 음성 에이전트가 LiveKit 에서 등록하는 이름. agent/agent.py 의 AGENT_NAME 과 같아야 해요. */
export const VOICE_AGENT_NAME = "coach-sam";

export function livekitConfig() {
  const url = process.env.LIVEKIT_URL;
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  if (!url || !apiKey || !apiSecret) return null;
  return { url, apiKey, apiSecret };
}

export function voiceConfigured() {
  return Boolean(livekitConfig() && process.env.VOICE_AGENT_SECRET);
}

/** 음성 에이전트(서버)만 부를 수 있는 내부 API 인지 확인합니다. */
export function isAgentRequest(req: Request) {
  const want = process.env.VOICE_AGENT_SECRET;
  const auth = req.headers.get("authorization") ?? "";
  const got = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!want || !got) return false;
  const a = Buffer.from(got);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}
