import { getAdmin } from "@/lib/supabase/admin";
import { catchUpClientMemory } from "@/lib/coach/memory";
import { sendText, settingsButton, setupBotProfile, siteUrl, telegramConfigured } from "@/lib/telegram/api";
import type { Profile } from "@/lib/types";

export const maxDuration = 300;

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** 매일 한 번(Vercel Cron) 실행: 텔레그램을 연결했고 일주일 넘게 세션이 없던 대표에게 이번 주 코칭을 권합니다. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  const fromVercelCron = req.headers.get("user-agent")?.startsWith("vercel-cron/") ?? false;
  if (secret ? auth !== `Bearer ${secret}` : !fromVercelCron) return new Response("forbidden", { status: 403 });
  if (!telegramConfigured()) return Response.json({ skipped: "telegram not configured" });
  await setupBotProfile().catch(() => {});

  const db = getAdmin();

  // 코칭 요약 반영이 실패했던 세션이 있으면 다시 시도 (사용자마다 최대 3개)
  const { data: linked } = await db.from("profiles").select("id").not("telegram_chat_id", "is", null);
  for (const u of linked ?? []) {
    await catchUpClientMemory(db, u.id).catch((e) => console.error("memory catch-up failed", u.id, e));
  }

  const { data } = await db
    .from("profiles")
    .select("*")
    .not("telegram_chat_id", "is", null)
    .eq("weekly_reminder", true);
  const profiles = (data ?? []) as (Profile & { last_reminded_at: string | null; telegram_linked_at: string | null })[];

  let sent = 0;
  for (const p of profiles) {
    if (p.last_reminded_at && Date.now() - new Date(p.last_reminded_at).getTime() < WEEK - 60 * 60 * 1000) continue;

    const [{ data: last }, { data: active }, { data: open }] = await Promise.all([
      db
        .from("coaching_sessions")
        .select("started_at")
        .eq("user_id", p.id)
        .order("started_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      db.from("coaching_sessions").select("id").eq("user_id", p.id).eq("status", "active").limit(1).maybeSingle(),
      db.from("action_items").select("title").eq("user_id", p.id).eq("status", "open").order("created_at").limit(1),
    ]);
    const lastAt = new Date(last?.started_at ?? p.telegram_linked_at ?? 0).getTime();
    if (active || Date.now() - lastAt < WEEK) continue;

    const name = p.display_name ?? "대표";
    const action = open?.[0]?.title;
    const text = action
      ? `${name}님, 이번 주 코칭 시간이에요. 📈\n\n지난번 정한 "${action}", 해보니 어땠나요? 편하게 답장 주시면 바로 세션을 시작할게요.`
      : `${name}님, 이번 주 코칭 시간이에요. 📈\n\n요즘 사업에서 가장 신경 쓰이는 게 뭔가요? 답장 주시면 바로 세션을 시작할게요.`;
    try {
      await sendText(p.telegram_chat_id!, text, settingsButton());
      await db.from("profiles").update({ last_reminded_at: new Date().toISOString() }).eq("id", p.id);
      sent++;
    } catch (e) {
      console.error("weekly reminder failed", p.id, e);
    }
  }
  return Response.json({ checked: profiles.length, sent, site: siteUrl() });
}
