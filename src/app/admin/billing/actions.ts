"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { getAdmin } from "@/lib/supabase/admin";
import { isOwner } from "@/lib/owner";
import { paypalConfigured, setupPayPal } from "@/lib/billing/paypal";

/** 운영자용: PayPal 상품·플랜·웹훅을 만들고 결과를 bot_state 에 남겨요. */
export async function runPayPalSetup(formData: FormData) {
  const { user } = await getUser();
  if (!(await isOwner(user))) redirect("/");
  if (!paypalConfigured()) redirect("/admin/billing");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? `https://${host}`;
  let result: string[];
  try {
    const r = await setupPayPal(siteUrl, { forcePlan: formData.get("force") === "1" });
    result = r.log;
  } catch (e) {
    result = [`실패: ${e instanceof Error ? e.message : String(e)}`];
  }
  await getAdmin()
    .from("bot_state")
    .upsert({ key: "paypal_setup_log", value: JSON.stringify({ at: new Date().toISOString(), log: result }), updated_at: new Date().toISOString() });
  redirect("/admin/billing");
}
