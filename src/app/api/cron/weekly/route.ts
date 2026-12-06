import { getAdmin } from "@/lib/supabase/admin";
import { catchUpClientMemory } from "@/lib/coach/memory";
import { loadGoalLadder } from "@/lib/goals";
import { kstWeekday } from "@/lib/week";
import { sendText, setupBotProfile, siteUrl, telegramConfigured } from "@/lib/telegram/api";
import { TG } from "@/lib/telegram/texts";
import type { Profile } from "@/lib/types";

export const maxDuration = 300;

const DAY = 24 * 60 * 60 * 1000;

/**
 * 매일 한국 시간 오전 10시(Vercel Cron) 실행.
 * - 코칭 요약 반영이 실패했던 세션을 다시 반영
 * - 월요일: 이번 주 목표가 없는 대표에게 지난주 목표 회고 + 이번 주 목표를 묻는 메시지
 * - 그 밖의 날: 7일 넘게 세션이 없는 대표에게 코칭을 권하는 메시지
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  const fromVercelCron = req.headers.get("user-agent")?.startsWith("vercel-cron/") ?? false;
  if (secret ? auth !== `Bearer ${secret}` : !fromVercelCron) return new Response("forbidden", { status: 403 });
  if (!telegramConfigured()) return Response.json({ skipped: "telegram not configured" });
  await setupBotProfile().catch(() => {});

  const db = getAdmin();
  const { data } = await db.from("profiles").select("*").not("telegram_chat_id", "is", null);
  const profiles = (data ?? []) as (Profile & { last_reminded_at: string | null; telegram_linked_at: string | null })[];

  for (const p of profiles) {
    await catchUpClientMemory(db, p.id).catch((e) => console.error("memory catch-up failed", p.id, e));
  }

  const monday = kstWeekday() === 0;
  let sent = 0;
  for (const p of profiles) {
    if (p.weekly_reminder === false) continue;
    const since = p.last_reminded_at ? Date.now() - new Date(p.last_reminded_at).getTime() : Infinity;
    const T = TG[p.locale === "en" ? "en" : "ko"];
    const name = p.display_name ?? T.defaultName;

    const { data: active } = await db.from("coaching_sessions").select("id").eq("user_id", p.id).eq("status", "active").limit(1).maybeSingle();
    if (active) continue;

    let text: string | null = null;
    if (monday) {
      if (since < 5 * DAY) continue;
      const ladder = await loadGoalLadder(db, p.id);
      if (!ladder.thisWeek) text = T.weeklyKickoff(name, ladder);
    } else {
      if (since < 7 * DAY - 60 * 60 * 1000) continue;
      const [{ data: last }, { data: open }] = await Promise.all([
        db.from("coaching_sessions").select("started_at").eq("user_id", p.id).order("started_at", { ascending: false }).limit(1).maybeSingle(),
        db.from("action_items").select("title").eq("user_id", p.id).eq("status", "open").order("created_at").limit(1),
      ]);
      const lastAt = new Date(last?.started_at ?? p.telegram_linked_at ?? 0).getTime();
      if (Date.now() - lastAt >= 7 * DAY) text = T.nudge(name, open?.[0]?.title ?? null);
    }
    if (!text) continue;

    try {
      await sendText(p.telegram_chat_id!, text, {
        reply_markup: { inline_keyboard: [[{ text: T.goalsButton, url: `${siteUrl()}/` }]] },
      });
      await db.from("profiles").update({ last_reminded_at: new Date().toISOString() }).eq("id", p.id);
      sent++;
    } catch (e) {
      console.error("weekly reminder failed", p.id, e);
    }
  }
  return Response.json({ checked: profiles.length, monday, sent, site: siteUrl() });
}
