import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdmin } from "@/lib/supabase/admin";
import type { PayPalSubscription } from "./paypal";

export type SubscriptionRow = {
  id: string;
  user_id: string;
  provider_subscription_id: string;
  plan_id: string;
  status: string;
  next_billing_time: string | null;
  updated_at: string;
};

/** PayPal 이 알려준 구독 상태를 DB에 반영해요 (서버 비밀키로만). */
export async function saveSubscription(userId: string, sub: PayPalSubscription, event: string) {
  const { error } = await getAdmin()
    .from("subscriptions")
    .upsert(
      {
        user_id: userId,
        provider: "paypal",
        provider_subscription_id: sub.id,
        plan_id: sub.plan_id,
        status: sub.status,
        next_billing_time: sub.billing_info?.next_billing_time ?? null,
        last_event: event,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "provider_subscription_id" },
    );
  if (error) throw new Error(`subscriptions upsert: ${error.message}`);
}

/** 로그인한 사람의 가장 최근 구독 (RLS 로 자기 것만 보여요). */
export async function latestSubscription(supabase: SupabaseClient, userId: string) {
  const { data } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as SubscriptionRow | null) ?? null;
}
