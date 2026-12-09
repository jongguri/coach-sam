import { getAdmin } from "@/lib/supabase/admin";
import { PRO_PLAN } from "./plans";

/**
 * PayPal Subscriptions (REST v1) + JS SDK v6.
 * 필요한 환경변수: PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_ENV(sandbox | live, 기본 sandbox).
 * 플랜·웹훅 ID는 운영자 화면에서 만들어 bot_state 에 저장하고, PAYPAL_PLAN_ID / PAYPAL_WEBHOOK_ID 가 있으면 그 값을 먼저 써요.
 */

export function paypalEnv(): "sandbox" | "live" {
  return process.env.PAYPAL_ENV === "live" ? "live" : "sandbox";
}

export function paypalConfigured() {
  return Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
}

export function paypalClientId() {
  return process.env.PAYPAL_CLIENT_ID ?? "";
}

const API_BASE = () => (paypalEnv() === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com");

export function sdkScriptUrl() {
  return paypalEnv() === "live" ? "https://www.paypal.com/web-sdk/v6/core" : "https://www.sandbox.paypal.com/web-sdk/v6/core";
}

let token: { value: string; expiresAt: number } | null = null;

async function accessToken() {
  if (token && token.expiresAt > Date.now() + 60_000) return token.value;
  const basic = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(`${API_BASE()}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal token ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  token = { value: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return token.value;
}

async function paypal<T>(path: string, init: { method?: string; body?: string } = {}): Promise<T> {
  const res = await fetch(`${API_BASE()}${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      Prefer: "return=representation",
    },
    body: init.body,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`PayPal ${init.method ?? "GET"} ${path} ${res.status} (debug ${res.headers.get("paypal-debug-id")}): ${await res.text()}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// ---------- 플랜·웹훅 ID 저장 (bot_state) ----------

const stateKey = (name: string) => `paypal_${paypalEnv()}_${name}`;

async function readState(name: string) {
  const { data } = await getAdmin().from("bot_state").select("value").eq("key", stateKey(name)).maybeSingle();
  return (data?.value as string | undefined) ?? null;
}

async function writeState(name: string, value: string) {
  await getAdmin()
    .from("bot_state")
    .upsert({ key: stateKey(name), value, updated_at: new Date().toISOString() });
}

export async function planId() {
  return process.env.PAYPAL_PLAN_ID || (await readState("plan_id"));
}

export async function webhookId() {
  return process.env.PAYPAL_WEBHOOK_ID || (await readState("webhook_id"));
}

const WEBHOOK_EVENTS = [
  "BILLING.SUBSCRIPTION.ACTIVATED",
  "BILLING.SUBSCRIPTION.UPDATED",
  "BILLING.SUBSCRIPTION.CANCELLED",
  "BILLING.SUBSCRIPTION.SUSPENDED",
  "BILLING.SUBSCRIPTION.EXPIRED",
  "BILLING.SUBSCRIPTION.PAYMENT.FAILED",
  "PAYMENT.SALE.COMPLETED",
];

/**
 * 운영자용: 상품 → 플랜(무료 체험 + 월 구독) → 웹훅을 한 번에 만들어 저장해요.
 * 이미 만든 것은 건너뛰고, force 이면 플랜을 새로 만들어요(가격을 바꿨을 때).
 */
export async function setupPayPal(siteUrl: string, opts: { forcePlan?: boolean } = {}) {
  const log: string[] = [];
  let productId = await readState("product_id");
  if (!productId) {
    const product = await paypal<{ id: string }>("/v1/catalogs/products", {
      method: "POST",
      body: JSON.stringify({
        name: PRO_PLAN.name,
        description: "AI business coaching for founders, on Telegram",
        type: "SERVICE",
        category: "SOFTWARE",
        home_url: siteUrl,
      }),
    });
    productId = product.id;
    await writeState("product_id", productId);
    log.push(`상품 생성: ${productId}`);
  }

  let plan = await planId();
  if (!plan || opts.forcePlan) {
    const created = await paypal<{ id: string }>("/v1/billing/plans", {
      method: "POST",
      body: JSON.stringify({
        product_id: productId,
        name: `${PRO_PLAN.name} (monthly)`,
        description: `${PRO_PLAN.trialDays}-day free trial, then $${PRO_PLAN.priceUsd}/month`,
        status: "ACTIVE",
        billing_cycles: [
          {
            frequency: { interval_unit: "DAY", interval_count: PRO_PLAN.trialDays },
            tenure_type: "TRIAL",
            sequence: 1,
            total_cycles: 1,
          },
          {
            frequency: { interval_unit: "MONTH", interval_count: 1 },
            tenure_type: "REGULAR",
            sequence: 2,
            total_cycles: 0,
            pricing_scheme: { fixed_price: { value: PRO_PLAN.priceUsd, currency_code: PRO_PLAN.currency } },
          },
        ],
        payment_preferences: { auto_bill_outstanding: true, payment_failure_threshold: 2 },
      }),
    });
    plan = created.id;
    await writeState("plan_id", plan);
    log.push(`플랜 생성: ${plan} (${PRO_PLAN.trialDays}일 무료 → 월 $${PRO_PLAN.priceUsd})`);
    if (process.env.PAYPAL_PLAN_ID) log.push("주의: PAYPAL_PLAN_ID 환경변수가 있어 그 값이 계속 쓰여요. 새 플랜을 쓰려면 지워 주세요.");
  }

  const url = `${siteUrl}/api/paypal/webhook`;
  let hook = await webhookId();
  if (!hook) {
    const existing = await paypal<{ webhooks: { id: string; url: string }[] }>("/v1/notifications/webhooks");
    const found = existing.webhooks.find((w) => w.url === url);
    if (found) hook = found.id;
    else {
      const created = await paypal<{ id: string }>("/v1/notifications/webhooks", {
        method: "POST",
        body: JSON.stringify({ url, event_types: WEBHOOK_EVENTS.map((name) => ({ name })) }),
      });
      hook = created.id;
    }
    await writeState("webhook_id", hook);
    log.push(`웹훅 등록: ${hook} → ${url}`);
  }
  if (log.length === 0) log.push("이미 모두 설정돼 있어요.");
  return { productId, planId: plan, webhookId: hook, log };
}

// ---------- 구독 ----------

export type PayPalSubscription = {
  id: string;
  status: string;
  plan_id: string;
  custom_id?: string;
  billing_info?: { next_billing_time?: string };
};

export async function createSubscription(userId: string, email: string | undefined) {
  const plan = await planId();
  if (!plan) throw new Error("PayPal 플랜이 아직 없어요. 운영자 화면에서 설정해 주세요.");
  return paypal<PayPalSubscription>("/v1/billing/subscriptions", {
    method: "POST",
    body: JSON.stringify({
      plan_id: plan,
      // 웹훅에서 어떤 회원의 구독인지 찾는 열쇠예요.
      custom_id: userId,
      ...(email ? { subscriber: { email_address: email } } : {}),
    }),
  });
}

export function getSubscription(id: string) {
  return paypal<PayPalSubscription>(`/v1/billing/subscriptions/${encodeURIComponent(id)}`);
}

export function cancelSubscription(id: string, reason: string) {
  return paypal<void>(`/v1/billing/subscriptions/${encodeURIComponent(id)}/cancel`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}

/**
 * 웹훅 서명 확인. PayPal 안내대로 받은 본문을 다시 직렬화하지 않고 그대로 붙여 보냅니다.
 */
export async function verifyWebhook(headers: Headers, rawBody: string) {
  const id = await webhookId();
  if (!id) return false;
  const h = (k: string) => JSON.stringify(headers.get(k) ?? "");
  const body =
    `{"auth_algo":${h("paypal-auth-algo")},"cert_url":${h("paypal-cert-url")},` +
    `"transmission_id":${h("paypal-transmission-id")},"transmission_sig":${h("paypal-transmission-sig")},` +
    `"transmission_time":${h("paypal-transmission-time")},"webhook_id":${JSON.stringify(id)},"webhook_event":${rawBody}}`;
  const res = await paypal<{ verification_status: string }>("/v1/notifications/verify-webhook-signature", {
    method: "POST",
    body,
  });
  return res.verification_status === "SUCCESS";
}
