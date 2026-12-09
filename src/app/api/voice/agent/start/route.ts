import { getAdmin } from "@/lib/supabase/admin";
import { isAgentRequest } from "@/lib/voice/config";
import { loadVideoSession, voiceStartPayload } from "@/lib/voice/session";

/** 음성 에이전트 전용: 통화 시작 시 코치 프롬프트(코칭 원칙·목표·장기 기억)를 받아 갑니다. */
export async function POST(req: Request) {
  if (!isAgentRequest(req)) return new Response("forbidden", { status: 403 });
  const { session_id } = (await req.json()) as { session_id?: string };
  if (!session_id) return Response.json({ error: "session_id" }, { status: 400 });
  const db = getAdmin();
  const session = await loadVideoSession(db, session_id);
  if (!session || session.status !== "active") return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json(await voiceStartPayload(db, session));
}
