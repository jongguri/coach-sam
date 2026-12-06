import type Anthropic from "@anthropic-ai/sdk";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { getAnthropic, COACH_MODEL } from "./anthropic";
import { loadCoachContext } from "./context";
import { buildSystem, KICKOFF_MESSAGE, KICKOFF_USER_FIRST, type CoachChannel } from "./prompt";
import type { ChatMessage, CoachingSession } from "@/lib/types";

export const REFUSAL_FALLBACK = "죄송해요, 이 부분은 제가 이어서 답하기 어려워요. 다른 방식으로 이야기해 주시겠어요?";

export async function loadHistory(db: SupabaseClient, sessionId: string) {
  const { data } = await db
    .from("messages")
    .select("id, role, content, created_at")
    .eq("session_id", sessionId)
    .order("created_at");
  return (data ?? []) as ChatMessage[];
}

/** 코치 응답 생성을 시작합니다. 웹은 텍스트를 실시간으로, 메신저는 완성본을 씁니다. */
export async function startCoachStream(
  db: SupabaseClient,
  userId: string,
  session: CoachingSession,
  history: ChatMessage[],
  channel: CoachChannel,
) {
  const ctx = await loadCoachContext(db, userId, session);
  const userFirst = history[0]?.role === "user";
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    { role: "user", content: userFirst ? KICKOFF_USER_FIRST : KICKOFF_MESSAGE },
    ...history.map((m) => ({ role: m.role, content: m.content })),
  ];
  return getAnthropic().beta.messages.stream(coachRequest(buildSystem(ctx, session.started_at, channel), messages));
}

/** 실제 코칭과 평가(eval)가 똑같은 설정으로 모델을 부르도록 한곳에 둡니다. */
export function coachRequest(
  system: ReturnType<typeof buildSystem>,
  messages: Anthropic.Beta.BetaMessageParam[],
): Anthropic.Beta.MessageCreateParamsNonStreaming {
  return {
    model: COACH_MODEL,
    max_tokens: 4000,
    // 코칭 대화는 짧은 응답이 중요하므로 effort 를 낮게 둡니다.
    output_config: { effort: "low" },
    // 안전 분류기가 응답을 거절할 경우 서버에서 자동으로 다른 모델로 이어서 답합니다.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    messages,
  };
}

export function replyText(final: Anthropic.Beta.BetaMessage) {
  const text = final.content
    .flatMap((b) => (b.type === "text" ? [b.text] : []))
    .join("")
    .trim();
  return final.stop_reason === "refusal" && !text ? "" : text;
}

export async function saveMessage(
  db: SupabaseClient,
  userId: string,
  sessionId: string,
  role: "user" | "assistant",
  content: string,
) {
  const { data, error } = await db
    .from("messages")
    .insert({ session_id: sessionId, user_id: userId, role, content })
    .select("id")
    .single();
  if (error || !data) throw new Error(error?.message ?? "메시지를 저장하지 못했어요.");
  return data.id as string;
}

/** 대표가 이 메시지 뒤에 또 말을 보냈는지. 그랬다면 지금 만든 답장은 낡은 것이에요. */
export async function hasNewerUserMessage(db: SupabaseClient, sessionId: string, messageId: string) {
  const { data } = await db
    .from("messages")
    .select("id")
    .eq("session_id", sessionId)
    .eq("role", "user")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return Boolean(data && data.id !== messageId);
}

/**
 * 메신저용: 응답을 끝까지 만든 뒤 저장하고 돌려줍니다.
 * isStale 이 true 를 돌려주면(그사이 대표가 새 메시지를 보냄) 저장·전송하지 않고 null 을 돌려줘요.
 * 새 메시지 쪽 처리가 전체 대화를 보고 한 번에 답합니다.
 */
export async function generateCoachReply(
  db: SupabaseClient,
  userId: string,
  session: CoachingSession,
  channel: CoachChannel,
  isStale?: () => Promise<boolean>,
) {
  const history = await loadHistory(db, session.id);
  const stream = await startCoachStream(db, userId, session, history, channel);
  const final = await stream.finalMessage();
  if (isStale && (await isStale())) return null;
  const reply = replyText(final) || REFUSAL_FALLBACK;
  await saveMessage(db, userId, session.id, "assistant", reply);
  return reply;
}

// ---------------- 세션 마무리 ----------------

const WrapSchema = z.object({
  summary: z.string().describe("세션 요약 2~4문장. 다음 세션의 코치가 읽고 사업 맥락을 이어갈 수 있게, 언급된 핵심 숫자 포함."),
  insights: z.array(z.string()).describe("대표가 세션에서 스스로 알아차린 것. 대표의 표현을 최대한 살려서. 0~3개."),
  action_items: z
    .array(
      z.object({
        title: z.string().describe("대표가 스스로 하겠다고 말한 구체적인 행동. 대표의 말을 살려 한 문장으로. 확인할 숫자가 있으면 포함."),
        due_date: z.string().nullable().describe("대표가 말한 기한이 있으면 YYYY-MM-DD, 없으면 null"),
      }),
    )
    .describe("대표가 명시적으로 하겠다고 정한 행동만. 코치가 제안했지만 대표가 동의하지 않은 것은 제외."),
  reviewed_actions: z
    .array(
      z.object({
        id: z.string().describe("지난 액션 아이템의 id"),
        status: z.enum(["done", "dropped", "open"]).describe("대화에서 확인된 상태. 계속하기로 했거나 불분명하면 open"),
        reflection: z.string().nullable().describe("해보니 어땠는지 대표의 회고 한 문장. 언급이 없으면 null"),
      }),
    )
    .describe("지난 세션의 액션 아이템 중 이번 대화에서 언급된 것만."),
});

export type WrapProposal = z.infer<typeof WrapSchema>;

export const EMPTY_WRAP: WrapProposal = { summary: "", insights: [], action_items: [], reviewed_actions: [] };

/** 대화 기록으로 요약·알아차림·액션 아이템 초안을 만듭니다. 실패하면 null. */
export async function proposeWrap(
  db: SupabaseClient,
  userId: string,
  session: CoachingSession,
): Promise<WrapProposal | null> {
  const msgs = await loadHistory(db, session.id);
  if (!msgs.some((m) => m.role === "user")) return EMPTY_WRAP;

  const ctx = await loadCoachContext(db, userId, session);
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  const transcript = msgs.map((m) => `${m.role === "user" ? "대표" : "코치"}: ${m.content}`).join("\n\n");
  const prevActions = ctx.openActions.length
    ? ctx.openActions.map((a) => `- id=${a.id} | ${a.title}`).join("\n")
    : "(없음)";

  const response = await getAnthropic().messages.parse({
    model: COACH_MODEL,
    max_tokens: 8000,
    output_config: { effort: "medium", format: zodOutputFormat(WrapSchema) },
    system:
      "당신은 비즈니스 코칭 세션 기록을 정리하는 비서입니다. 대화에 실제로 나온 내용만 근거로, 한국어로 정리합니다. 대표가 스스로 정하지 않은 행동을 만들어내지 마세요.",
    messages: [
      {
        role: "user",
        content: `오늘 날짜: ${today}\n\n# 지난 세션에서 정한 액션 아이템\n${prevActions}\n\n# 이번 세션 대화\n${transcript}`,
      },
    ],
  });

  if (response.stop_reason === "refusal" || !response.parsed_output) return null;
  const validIds = new Set(ctx.openActions.map((a) => a.id));
  const out = response.parsed_output;
  return { ...out, reviewed_actions: out.reviewed_actions.filter((r) => validIds.has(r.id)) };
}

/** 확정된 마무리 내용을 저장하고 세션을 완료 처리합니다. */
export async function applyWrap(db: SupabaseClient, userId: string, sessionId: string, payload: WrapProposal) {
  const now = new Date().toISOString();
  const { data: session } = await db
    .from("coaching_sessions")
    .select("id, goal_id")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .single();
  if (!session) throw new Error("세션을 찾을 수 없어요.");

  const actions = payload.action_items.map((a) => ({ ...a, title: a.title.trim() })).filter((a) => a.title);
  if (actions.length) {
    await db.from("action_items").insert(
      actions.map((a) => ({
        user_id: userId,
        session_id: sessionId,
        goal_id: session.goal_id,
        title: a.title,
        due_date: a.due_date || null,
      })),
    );
  }

  for (const r of payload.reviewed_actions) {
    await db
      .from("action_items")
      .update({
        status: r.status,
        reflection: r.reflection,
        reviewed_session_id: sessionId,
        completed_at: r.status === "open" ? null : now,
      })
      .eq("id", r.id)
      .eq("user_id", userId);
  }

  // 대표가 직접 완료/중단 처리한 항목도 이번 세션에서 다뤄진 것으로 표시
  await db
    .from("action_items")
    .update({ reviewed_session_id: sessionId })
    .eq("user_id", userId)
    .neq("status", "open")
    .is("reviewed_session_id", null)
    .neq("session_id", sessionId);

  await db
    .from("coaching_sessions")
    .update({
      status: "completed",
      summary: payload.summary.trim() || null,
      insights: payload.insights.map((s) => s.trim()).filter(Boolean),
      ended_at: now,
    })
    .eq("id", sessionId)
    .eq("user_id", userId);
}
