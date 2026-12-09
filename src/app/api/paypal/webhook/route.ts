import { getSubscription, paypalConfigured, verifyWebhook } from "@/lib/billing/paypal";
import { saveSubscription } from "@/lib/billing/subscription";

type Event = {
  id: string;
  event_type: string;
  resource?: { id?: string; billing_agreement_id?: string; custom_id?: string };
};

/** PayPal 웹훅: 서명을 확인하고, 구독 상태를 PayPal 에서 다시 읽어 저장해요. */
export async function POST(req: Request) {
  if (!paypalConfigured()) return new Response("not configured", { status: 503 });
  const raw = await req.text();

  let ok = false;
  try {
    ok = await verifyWebhook(req.headers, raw);
  } catch (e) {
    console.error("[paypal] verify webhook", e);
    return new Response("verify error", { status: 500 }); // PayPal 이 다시 보내요
  }
  if (!ok) return new Response("invalid signature", { status: 400 });

  const event = JSON.parse(raw) as Event;
  // 구독 이벤트는 resource.id 가, 결제(PAYMENT.SALE.*) 이벤트는 billing_agreement_id 가 구독 ID 예요.
  const subId = event.event_type.startsWith("BILLING.SUBSCRIPTION.") ? event.resource?.id : event.resource?.billing_agreement_id;
  if (!subId) return new Response("ignored");

  try {
    const sub = await getSubscription(subId);
    if (!sub.custom_id) return new Response("no owner");
    await saveSubscription(sub.custom_id, sub, event.event_type);
  } catch (e) {
    console.error("[paypal] webhook handle", event.event_type, e);
    return new Response("error", { status: 500 });
  }
  return new Response("ok");
}
