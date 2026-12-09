import { getUser } from "@/lib/supabase/server";
import { createSubscription, paypalConfigured } from "@/lib/billing/paypal";
import { latestSubscription } from "@/lib/billing/subscription";
import { isPaidStatus } from "@/lib/billing/plans";

/** 구독 만들기: 브라우저의 PayPal 버튼이 이 응답(subscriptionId)으로 결제 창을 열어요. */
export async function POST() {
  if (!paypalConfigured()) return Response.json({ error: "not_configured" }, { status: 503 });
  const { supabase, user } = await getUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });

  const current = await latestSubscription(supabase, user.id);
  if (current && isPaidStatus(current.status)) return Response.json({ error: "already_active" }, { status: 409 });

  try {
    const sub = await createSubscription(user.id, user.email);
    return Response.json({ subscriptionId: sub.id });
  } catch (e) {
    console.error("[paypal] create subscription", e);
    return Response.json({ error: "paypal_error" }, { status: 502 });
  }
}
