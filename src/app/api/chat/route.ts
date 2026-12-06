import Anthropic from "@anthropic-ai/sdk";
import { getUser } from "@/lib/supabase/server";
import { getAnthropic, COACH_MODEL } from "@/lib/coach/anthropic";
import { loadCoachContext } from "@/lib/coach/context";
import { buildSystem, KICKOFF_MESSAGE } from "@/lib/coach/prompt";
import type { ChatMessage, CoachingSession } from "@/lib/types";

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
    const { error } = await supabase
      .from("messages")
      .insert({ session_id: session.id, user_id: user.id, role: "user", content: text });
    if (error) return new Response(error.message, { status: 500 });
  }

  const { data: history } = await supabase
    .from("messages")
    .select("id, role, content, created_at")
    .eq("session_id", session.id)
    .order("created_at");
  const msgs = (history ?? []) as ChatMessage[];

  // 사용자 메시지 없이 호출됐는데 이미 대화가 있으면(새로고침 등) 다시 생성하지 않음
  if (!text && msgs.length > 0) return new Response("", { status: 204 });

  const ctx = await loadCoachContext(supabase, user.id, session);

  const messages: Anthropic.Beta.BetaMessageParam[] = [
    { role: "user", content: KICKOFF_MESSAGE },
    ...msgs.map((m) => ({ role: m.role, content: m.content })),
  ];

  const stream = getAnthropic().beta.messages.stream({
    model: COACH_MODEL,
    max_tokens: 4000,
    // 코칭 대화는 짧은 응답이 중요하므로 effort 를 낮게 둡니다.
    output_config: { effort: "low" },
    // 안전 분류기가 응답을 거절할 경우 서버에서 자동으로 다른 모델로 이어서 답합니다.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: buildSystem(ctx, session.started_at),
    messages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      stream.on("text", (delta) => controller.enqueue(encoder.encode(delta)));
      try {
        const final = await stream.finalMessage();
        const reply = final.content
          .flatMap((b) => (b.type === "text" ? [b.text] : []))
          .join("")
          .trim();
        if (final.stop_reason === "refusal" || !reply) {
          const fallback =
            "죄송해요, 이 부분은 제가 이어서 답하기 어려워요. 다른 방식으로 이야기해 주시겠어요?";
          if (!reply) controller.enqueue(encoder.encode(fallback));
          await supabase.from("messages").insert({
            session_id: session.id,
            user_id: user.id,
            role: "assistant",
            content: reply || fallback,
          });
        } else {
          await supabase
            .from("messages")
            .insert({ session_id: session.id, user_id: user.id, role: "assistant", content: reply });
        }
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
