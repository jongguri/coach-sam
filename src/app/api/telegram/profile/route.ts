import { connection } from "next/server";
import { BOT_IDENTITY, setupBotProfile, telegramConfigured } from "@/lib/telegram/api";

/**
 * 봇 이름·소개·사진·명령어를 지금 맞춥니다. 이미 같으면 아무것도 바꾸지 않아 여러 번 불러도 안전해요.
 * (평소에는 첫 텔레그램 메시지나 매일 크론에서 자동으로 실행돼요.)
 */
export async function GET() {
  await connection(); // 빌드 때 미리 실행되지 않고, 요청마다 실행되게
  if (!telegramConfigured()) return Response.json({ ok: false, reason: "telegram not configured" });
  try {
    const errors = await setupBotProfile();
    if (errors.length) return Response.json({ ok: false, errors }, { status: 500 });
    return Response.json({ ok: true, name: BOT_IDENTITY.name, photoVersion: BOT_IDENTITY.photoVersion });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
