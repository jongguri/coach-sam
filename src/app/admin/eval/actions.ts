"use server";

import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { getAdmin } from "@/lib/supabase/admin";
import { isOwner } from "@/lib/owner";
import { runEval, EVAL_API_ENABLED } from "@/lib/coach/eval";

export async function startEval(formData: FormData) {
  const { user } = await getUser();
  if (!(await isOwner(user))) redirect("/");
  if (!EVAL_API_ENABLED) redirect("/admin/eval?off=1");
  const k = Math.min(5, Math.max(1, Number(formData.get("k")) || 3));
  const report = await runEval(k);
  await getAdmin()
    .from("bot_state")
    .upsert({ key: "eval_last", value: JSON.stringify({ ...report, ranAt: new Date().toISOString() }), updated_at: new Date().toISOString() });
  redirect("/admin/eval");
}

/** 운영자 본인 계정에서 코칭 요약에 아직 반영되지 않은 세션을 지금 반영합니다. */
export async function catchUpMyMemory() {
  const { user } = await getUser();
  if (!(await isOwner(user))) redirect("/");
  const { catchUpClientMemory } = await import("@/lib/coach/memory");
  await catchUpClientMemory(getAdmin(), user!.id);
  redirect("/summary");
}
