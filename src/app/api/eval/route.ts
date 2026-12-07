import { createHash, timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { getAdmin } from "@/lib/supabase/admin";
import { runEval, EVAL_API_ENABLED } from "@/lib/coach/eval";

export const maxDuration = 300;

/**
 * 코칭 품질 반복 평가(pass^k)를 실행하고 결과를 저장합니다.
 * 운영자와 Claude가 버튼 없이 돌릴 수 있도록 비밀 키로 보호해요.
 * 코드에는 키의 SHA-256 해시만 있고, 키 자체는 저장소에 없어요. (EVAL_KEY_SHA256 환경변수로 바꿀 수 있어요)
 *   GET /api/eval?key=...&k=3            → 실행 후 결과 JSON
 *   GET /api/eval?key=...&only=english   → 일부 시나리오만
 *   GET /api/eval?key=...&last=1         → 마지막 결과만 보기 (실행 안 함)
 */
const KEY_SHA256 = process.env.EVAL_KEY_SHA256 ?? "9a4e275855151f6726be8f428daa65f2780680b34cc26d5803b367611a49db28";

function authorized(key: string | null) {
  if (!key) return false;
  const a = Buffer.from(createHash("sha256").update(key).digest("hex"));
  const b = Buffer.from(KEY_SHA256);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  await connection();
  const url = new URL(req.url);
  if (!authorized(url.searchParams.get("key"))) return new Response("forbidden", { status: 403 });
  const db = getAdmin();

  if (url.searchParams.get("last")) {
    const { data } = await db.from("bot_state").select("value").eq("key", "eval_last").maybeSingle();
    return new Response(data?.value ?? "{}", { headers: { "content-type": "application/json; charset=utf-8" } });
  }

  if (!EVAL_API_ENABLED) {
    return Response.json({ error: "API 평가는 꺼져 있어요 (API 크레딧 보호). 대표님 허락 후 EVAL_API_ENABLED=1 로 켜요." }, { status: 403 });
  }
  const k = Math.min(5, Math.max(1, Number(url.searchParams.get("k")) || 3));
  const only = url.searchParams.get("only")?.split(",").filter(Boolean);
  const report = { ...(await runEval(k, only)), ranAt: new Date().toISOString() };
  await db.from("bot_state").upsert({ key: "eval_last", value: JSON.stringify(report), updated_at: report.ranAt });
  return Response.json(report);
}
