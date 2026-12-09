import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Loading } from "@/components/Loading";
import { SubmitButton } from "@/components/SubmitButton";
import { getUser } from "@/lib/supabase/server";
import { getAdmin } from "@/lib/supabase/admin";
import { isOwner } from "@/lib/owner";
import { PRO_PLAN } from "@/lib/billing/plans";
import { paypalConfigured, paypalEnv, planId, webhookId } from "@/lib/billing/paypal";
import { runPayPalSetup } from "./actions";

export default function AdminBillingPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AdminBilling />
    </Suspense>
  );
}

function Row({ k, v, ok }: { k: string; v: string; ok: boolean }) {
  return (
    <li className="flex justify-between gap-3 py-2">
      <span className="text-sub">{k}</span>
      <span className={`font-mono text-sm ${ok ? "text-ink" : "text-amber-700"}`}>{v}</span>
    </li>
  );
}

async function AdminBilling() {
  const { user } = await getUser();
  if (!user) redirect("/login");
  if (!(await isOwner(user))) redirect("/");

  const configured = paypalConfigured();
  const [plan, hook, logRow, subs] = await Promise.all([
    configured ? planId() : null,
    configured ? webhookId() : null,
    getAdmin().from("bot_state").select("value").eq("key", "paypal_setup_log").maybeSingle(),
    getAdmin().from("subscriptions").select("status"),
  ]);
  const last = logRow.data ? (JSON.parse(logRow.data.value) as { at: string; log: string[] }) : null;
  const counts = (subs.data ?? []).reduce<Record<string, number>>((m, r) => ((m[r.status] = (m[r.status] ?? 0) + 1), m), {});

  return (
    <>
      <Header locale="ko" />
      <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
        <section className="card space-y-3">
          <h1 className="text-xl font-bold">PayPal 결제 설정</h1>
          <p className="text-sm text-sub">
            Vercel 환경변수에 PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_ENV(sandbox 또는 live)를 넣고 재배포한 뒤, 아래 버튼을 누르면
            상품, 플랜({PRO_PLAN.trialDays}일 무료 → 월 ${PRO_PLAN.priceUsd}), 웹훅을 한 번에 만들어요.
          </p>
          <ul className="divide-y divide-line">
            <Row k="환경" v={paypalEnv()} ok />
            <Row k="API 키" v={configured ? "설정됨" : "없음"} ok={configured} />
            <Row k="플랜 ID" v={plan ?? "없음"} ok={Boolean(plan)} />
            <Row k="웹훅 ID" v={hook ?? "없음"} ok={Boolean(hook)} />
          </ul>
          {configured && (
            <div className="flex flex-wrap gap-3">
              <form action={runPayPalSetup}>
                <SubmitButton label="PayPal 설정 만들기" pending="만드는 중..." className="btn-primary" />
              </form>
              {plan && (
                <form action={runPayPalSetup}>
                  <input type="hidden" name="force" value="1" />
                  <SubmitButton label="가격 바꾼 뒤 플랜 새로 만들기" pending="만드는 중..." className="btn-ghost" />
                </form>
              )}
            </div>
          )}
          {last && (
            <div className="rounded-2xl bg-soft p-4 text-sm">
              <p className="font-semibold text-sub">마지막 실행 {new Date(last.at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}</p>
              <ul className="mt-1 space-y-0.5 break-all text-sub">
                {last.log.map((l, i) => (
                  <li key={i}>• {l}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
        <section className="card">
          <h2 className="text-lg font-bold">구독 현황</h2>
          <p className="mt-2 text-sub">
            {Object.keys(counts).length === 0
              ? "아직 구독이 없어요."
              : Object.entries(counts)
                  .map(([k, v]) => `${k} ${v}`)
                  .join(" · ")}
          </p>
        </section>
      </main>
    </>
  );
}
