import { getAdmin } from "@/lib/supabase/admin";
import { saveMessage } from "@/lib/coach/engine";
import { isAgentRequest } from "@/lib/voice/config";
import { loadVideoSession } from "@/lib/voice/session";

/**
 * 음성 에이전트 전용: 확정된 발화를 저장합니다.
 * 대표의 말은 음성 인식 최종 결과, 코치의 말은 실제로 소리 내어 말한 부분까지(끊겼으면 끊긴 곳까지)예요.
 */
export async function POST(req: Request) {
  if (!isAgentRequest(req)) return new Response("forbidden", { status: 403 });
  const body = (await req.json()) as { session_id?: string; role?: string; content?: string };
  const content = body.content?.trim();
  if (!body.session_id || !content || (body.role !== "user" && body.role !== "assistant")) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const db = getAdmin();
  const session = await loadVideoSession(db, body.session_id);
  if (!session || session.status !== "active") return Response.json({ error: "not_found" }, { status: 404 });
  const id = await saveMessage(db, session.user_id, session.id, body.role, content);
  return Response.json({ id });
}
