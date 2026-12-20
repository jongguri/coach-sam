import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdmin } from "@/lib/supabase/admin";
import { paypalEnv, type PayPalSubscription } from "./paypal";
import { isPaidStatus } from "./plans";

export type PayPalEnvName = "sandbox" | "live";

export type SubscriptionRow = {
  id: string;
  user_id: string;
  provider_subscription_id: string;
  plan_id: string;
  status: string;
  /** 0010 마이그레이션 전에는 없어요. 없으면 sandbox 로 봐요(그때까지 모든 구독이 샌드박스였어요). */
  environment?: string | null;
  next_billing_time: string | null;
  updated_at: string;
};

/** 이 구독 행이 만들어진 PayPal 환경 */
export function subscriptionEnv(row: Pick<SubscriptionRow, "environment"> | null | undefined): PayPalEnvName {
  return row?.environment === "live" ? "live" : "sandbox";
}

/**
 * 유료 권한(음성 콜 무제한 등)을 주는 구독인지.
 * 실제 결제(live) 환경에서 만든 ACTIVE 구독만 인정해요. 샌드박스 구독은 무료 테스트 계정으로 누구나 만들 수 있어서 권한을 주지 않아요.
 * 되돌리는 스위치: 환경 변수 PAYPAL_SANDBOX_GRANTS_ACCESS=1 이면 예전처럼 샌드박스 ACTIVE 도 인정해요.
 */
export function grantsPaidAccess(row: Pick<SubscriptionRow, "status" | "environment"> | null | undefined): boolean {
  if (!row || !isPaidStatus(row.status)) return false;
  if (subscriptionEnv(row) === "live") return true;
  return process.env.PAYPAL_SANDBOX_GRANTS_ACCESS === "1";
}

/** PayPal 이 알려준 구독 상태를 DB에 반영해요 (서버 비밀키로만). */
export async function saveSubscription(userId: string, sub: PayPalSubscription, event: string) {
  const row = {
    user_id: userId,
    provider: "paypal",
    provider_subscription_id: sub.id,
    plan_id: sub.plan_id,
    status: sub.status,
    next_billing_time: sub.billing_info?.next_billing_time ?? null,
    last_event: event,
    updated_at: new Date().toISOString(),
    environment: paypalEnv() as PayPalEnvName,
  };
  let { error } = await getAdmin().from("subscriptions").upsert(row, { onConflict: "provider_subscription_id" });
  // 0010 마이그레이션 전에 이 코드가 배포돼도 결제 기록이 끊기지 않게, environment 컬럼이 없으면 빼고 다시 저장해요.
  if (error && /environment/.test(error.message)) {
    console.warn("[billing] subscriptions.environment missing; run migration 0010");
    const { environment: _omit, ...legacy } = row;
    void _omit;
    ({ error } = await getAdmin().from("subscriptions").upsert(legacy, { onConflict: "provider_subscription_id" }));
  }
  if (error) throw new Error(`subscriptions upsert: ${error.message}`);
}

/**
 * 로그인한 사람의 가장 최근 구독 중, 지금 PayPal 환경(PAYPAL_ENV)에서 만든 것 (RLS 로 자기 것만 보여요).
 * 실결제로 바꾼 뒤에는 예전 샌드박스 구독이 "구독 중"으로 보이거나 새 구독을 막지 않아요.
 */
export async function latestSubscription(supabase: SupabaseClient, userId: string, env: PayPalEnvName = paypalEnv()) {
  const { data } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);
  const rows = (data as SubscriptionRow[] | null) ?? [];
  return rows.find((r) => subscriptionEnv(r) === env) ?? null;
}
