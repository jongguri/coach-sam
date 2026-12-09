import { getUser } from "@/lib/supabase/server";
import { getSubscription, paypalConfigured } from "@/lib/billing/paypal";
import { saveSubscription } from "@/lib/billing/subscription";

/**
 * 결제 승인 직후 확인: PayPal 에서 상태를 직접 다시 읽고, 이 회원의 구독인지(custom_id) 확인한 뒤 저장해요.
 * 웹훅이 늦게 와도 화면이 바로 바뀌도록 하는 용도이고, 최종 상태는 웹훅이 계속 맞춰 줘요.
 */
export async function POST(req: Request) {
  if (!paypalConfigured()) return Response.json({ error: "not_configured" }, { status: 503 });
  const { user } = await getUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { subscriptionId?: unknown } | null;
  const id = typeof body?.subscriptionId === "string" ? body.subscriptionId : "";
  if (!/^I-[A-Z0-9]+$/.test(id)) return Response.json({ error: "bad_request" }, { status: 400 });

  try {
    const sub = await getSubscription(id);
    if (sub.custom_id !== user.id) return Response.json({ error: "forbidden" }, { status: 403 });
    await saveSubscription(user.id, sub, "client.approve");
    return Response.json({ status: sub.status });
  } catch (e) {
    console.error("[paypal] confirm subscription", e);
    return Response.json({ error: "paypal_error" }, { status: 502 });
  }
}
