import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { getUser } from "@/lib/supabase/server";
import { getAnthropic, COACH_MODEL } from "@/lib/coach/anthropic";
import { loadCoachContext } from "@/lib/coach/context";
import type { ChatMessage, CoachingSession } from "@/lib/types";

export const maxDuration = 300;

const WrapSchema = z.object({
  summary: z.string().describe("세션 요약 2~4문장. 다음 세션의 코치가 읽고 맥락을 이어갈 수 있게."),
  insights: z.array(z.string()).describe("사용자가 세션에서 스스로 알아차린 것. 사용자의 표현을 최대한 살려서. 0~3개."),
  action_items: z
    .array(
      z.object({
        title: z.string().describe("사용자가 스스로 하겠다고 말한 구체적인 행동. 사용자의 말을 그대로 살려 한 문장으로."),
        due_date: z.string().nullable().describe("사용자가 말한 기한이 있으면 YYYY-MM-DD, 없으면 null"),
      }),
    )
    .describe("사용자가 명시적으로 하겠다고 정한 행동만. 코치가 제안했지만 사용자가 동의하지 않은 것은 제외."),
  reviewed_actions: z
    .array(
      z.object({
        id: z.string().describe("지난 액션 아이템의 id"),
        status: z.enum(["done", "dropped", "open"]).describe("대화에서 확인된 상태. 계속하기로 했거나 불분명하면 open"),
        reflection: z.string().nullable().describe("해보니 어땠는지 사용자의 회고 한 문장. 언급이 없으면 null"),
      }),
    )
    .describe("지난 세션의 액션 아이템 중 이번 대화에서 언급된 것만."),
});

export type WrapProposal = z.infer<typeof WrapSchema>;

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await getUser();
  if (!user) return Response.json({ error: "로그인이 필요해요." }, { status: 401 });

  const { data: session } = await supabase
    .from("coaching_sessions")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single<CoachingSession>();
  if (!session) return Response.json({ error: "세션을 찾을 수 없어요." }, { status: 404 });

  const { data: history } = await supabase
    .from("messages")
    .select("id, role, content, created_at")
    .eq("session_id", id)
    .order("created_at");
  const msgs = (history ?? []) as ChatMessage[];
  if (!msgs.some((m) => m.role === "user")) {
    return Response.json({ summary: "", insights: [], action_items: [], reviewed_actions: [] });
  }

  const ctx = await loadCoachContext(supabase, user.id, session);
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  const transcript = msgs
    .map((m) => `${m.role === "user" ? "사용자" : "코치"}: ${m.content}`)
    .join("\n\n");
  const prevActions = ctx.openActions.length
    ? ctx.openActions.map((a) => `- id=${a.id} | ${a.title}`).join("\n")
    : "(없음)";

  const response = await getAnthropic().messages.parse({
    model: COACH_MODEL,
    max_tokens: 8000,
    output_config: { effort: "medium", format: zodOutputFormat(WrapSchema) },
    system:
      "당신은 코칭 세션 기록을 정리하는 비서입니다. 대화에 실제로 나온 내용만 근거로, 한국어로 정리합니다. 사용자가 스스로 정하지 않은 행동을 만들어내지 마세요.",
    messages: [
      {
        role: "user",
        content: `오늘 날짜: ${today}\n\n# 지난 세션에서 정한 액션 아이템\n${prevActions}\n\n# 이번 세션 대화\n${transcript}`,
      },
    ],
  });

  if (response.stop_reason === "refusal" || !response.parsed_output) {
    return Response.json({ error: "세션 정리에 실패했어요. 직접 입력해 주세요." }, { status: 502 });
  }
  const validIds = new Set(ctx.openActions.map((a) => a.id));
  const out = response.parsed_output;
  return Response.json({
    ...out,
    reviewed_actions: out.reviewed_actions.filter((r) => validIds.has(r.id)),
  });
}
