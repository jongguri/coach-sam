import { getUser } from "@/lib/supabase/server";
import { loadHistory, REFUSAL_FALLBACK, replyText, saveMessage, startCoachStream } from "@/lib/coach/engine";
import type { CoachingSession } from "@/lib/types";

export const maxDuration = 300;

export async function POST(req: Request) {
  const { supabase, user } = await getUser();
  if (!user) return new Response("로그인이 필요해요.", { status: 401 });

  const body = (await req.json()) as { sessionId?: string; message?: string };
  if (!body.sessionId) return new Response("sessionId 가 필요해요.", { status: 400 });

  const { data: session } = await supabase
    .from("coaching_sessions")
    .select("*")
    .eq("id", body.sessionId)
    .eq("user_id", user.id)
    .single<CoachingSession>();
  if (!session) return new Response("세션을 찾을 수 없어요.", { status: 404 });
  if (session.status !== "active") return new Response("이미 마무리된 세션이에요.", { status: 409 });

  const text = body.message?.trim();
  if (text) {
    try {
      await saveMessage(supabase, user.id, session.id, "user", text);
    } catch (e) {
      return new Response((e as Error).message, { status: 500 });
    }
  }

  const history = await loadHistory(supabase, session.id);
  // 사용자 메시지 없이 호출됐는데 이미 대화가 있으면(새로고침 등) 다시 생성하지 않음
  if (!text && history.length > 0) return new Response("", { status: 204 });

  const stream = await startCoachStream(supabase, user.id, session, history, "web");

  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      stream.on("text", (delta) => controller.enqueue(encoder.encode(delta)));
      try {
        const final = await stream.finalMessage();
        let reply = replyText(final);
        if (!reply) {
          reply = REFUSAL_FALLBACK;
          controller.enqueue(encoder.encode(reply));
        }
        await saveMessage(supabase, user.id, session.id, "assistant", reply);
        controller.close();
      } catch (err) {
        console.error("coach stream error", err);
        controller.enqueue(encoder.encode("\n\n(연결에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.)"));
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
