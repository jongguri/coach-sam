import { after } from "next/server";
import { getAdmin } from "@/lib/supabase/admin";
import { wrapSession } from "@/lib/coach/wrap";
import { isAgentRequest } from "@/lib/voice/config";
import { claimForWrap, loadVideoSession } from "@/lib/voice/session";
import { sendText, siteUrl, telegramConfigured } from "@/lib/telegram/api";
import { TG } from "@/lib/telegram/texts";

export const maxDuration = 300;

/**
 * 음성 에이전트 전용: 통화가 끝나면 텔레그램 /end 와 똑같이 세션을 정리하고(목표·액션·요약·장기 기억),
 * 텔레그램이 연결돼 있으면 정리 내용을 메신저로 보냅니다.
 */
export async function POST(req: Request) {
  if (!isAgentRequest(req)) return new Response("forbidden", { status: 403 });
  const { session_id } = (await req.json()) as { session_id?: string };
  if (!session_id) return Response.json({ error: "session_id" }, { status: 400 });
  const db = getAdmin();
  const session = await loadVideoSession(db, session_id);
  if (!session || !(await claimForWrap(db, session.id))) return Response.json({ ok: true, skipped: true });

  after(async () => {
    const { count } = await db
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("session_id", session.id)
      .eq("role", "user");
    const proposal = await wrapSession(db, session.user_id, session);
    // 대표가 한마디도 하지 않은 통화는 메신저로 알리지 않아요.
    if (!count || !telegramConfigured()) return;
    const { data: profile } = await db
      .from("profiles")
      .select("telegram_chat_id, locale")
      .eq("id", session.user_id)
      .single();
    if (!profile?.telegram_chat_id) return;
    const T = TG[profile.locale === "en" ? "en" : "ko"];
    await sendText(profile.telegram_chat_id, T.wrap(proposal, siteUrl()));
  });
  return Response.json({ ok: true });
}
