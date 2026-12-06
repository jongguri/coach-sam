import { after } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { telegramConfigured, webhookSecret } from "@/lib/telegram/api";
import { handleUpdate, type TgUpdate } from "@/lib/telegram/bot";

export const maxDuration = 300;

function sameSecret(got: string | null) {
  if (!got) return false;
  const a = Buffer.from(got);
  const b = Buffer.from(webhookSecret());
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  if (!telegramConfigured()) return new Response("not configured", { status: 503 });
  if (!sameSecret(req.headers.get("x-telegram-bot-api-secret-token"))) {
    return new Response("forbidden", { status: 403 });
  }
  const update = (await req.json()) as TgUpdate;
  // 텔레그램에는 바로 200을 돌려주고, 코치 응답은 응답 후에 만들어 보냅니다.
  after(() => handleUpdate(update));
  return new Response("ok");
}
