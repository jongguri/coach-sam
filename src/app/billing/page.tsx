import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Loading } from "@/components/Loading";
import { SubmitButton } from "@/components/SubmitButton";
import { getUser } from "@/lib/supabase/server";
import { requestLocale } from "@/lib/locale";
import { formatDay } from "@/lib/i18n";
import { tm } from "@/lib/i18n-marketing";
import { PRO_PLAN } from "@/lib/billing/plans";
import { paypalClientId, paypalConfigured, paypalEnv, planId, sdkScriptUrl } from "@/lib/billing/paypal";
import { isOwner } from "@/lib/owner";
import { latestSubscription } from "@/lib/billing/subscription";
import { PayPalSubscribe } from "./PayPalSubscribe";
import { cancelMySubscription } from "./actions";

export default function BillingPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Billing />
    </Suspense>
  );
}

async function Billing() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const [{ data: profile }, sub] = await Promise.all([
    supabase.from("profiles").select("locale").eq("id", user.id).maybeSingle(),
    latestSubscription(supabase, user.id),
  ]);
  const locale = await requestLocale(profile?.locale);
  const d = tm(locale);
  const b = d.billing;
  const ready = paypalConfigured() && Boolean(await planId().catch(() => null));
  // PAYPAL_ENV 가 live 가 아니면(샌드박스) 실제 결제가 안 돼요. 방문자에게는 그 사실을 알리고, 버튼은 운영자 테스트용으로만 보여요.
  const sandbox = paypalEnv() !== "live";
  const owner = sandbox && ready ? await isOwner(user).catch(() => false) : false;
  const status = sub?.status ?? null;
  const live = status === "ACTIVE" || status === "SUSPENDED" || status === "APPROVED";

  const badge =
    status === "ACTIVE"
      ? { text: b.statusActive, cls: "bg-emerald-50 text-emerald-700" }
      : status === "SUSPENDED"
        ? { text: b.statusSuspended, cls: "bg-amber-50 text-amber-800" }
        : status === "APPROVED" || status === "APPROVAL_PENDING"
          ? { text: b.statusPending, cls: "bg-soft text-sub" }
          : status === "CANCELLED" || status === "EXPIRED"
            ? { text: b.statusCancelled, cls: "bg-soft text-mute" }
            : null;

  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
        <section>
          <h1 className="font-display text-[1.75rem] font-bold">{b.title}</h1>
          <p className="mt-1 text-sub">{b.lead}</p>
        </section>

        <section className="card space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-lg font-bold text-brand">FounderCoach {d.pricing.planName}</p>
              <p className="mt-1 flex items-end gap-1">
                <span className="text-4xl font-extrabold">${PRO_PLAN.priceUsd}</span>
                <span className="mb-1 text-sub">{d.pricing.perMonth}</span>
              </p>
              <p className="mt-1 text-sm text-mute">{d.pricing.priceNote}</p>
            </div>
            {badge && <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${badge.cls}`}>{badge.text}</span>}
          </div>

          <ul className="space-y-2 text-sub">
            {d.pricing.features.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="text-brand">✓</span>
                {f}
              </li>
            ))}
          </ul>

          {live ? (
            <div className="space-y-3 border-t border-line pt-5">
              {sandbox && <p role="note" className="rounded-2xl border border-brand/25 bg-brand-soft p-4 text-sm leading-relaxed text-ink">{b.testSub}</p>}
              {sub?.next_billing_time && status === "ACTIVE" && (
                <p className="text-sm text-sub">{b.nextBilling(formatDay(sub.next_billing_time, locale))}</p>
              )}
              {status === "SUSPENDED" && <p className="text-sm text-amber-800">{b.suspendedHelp}</p>}
              <p className="text-sm text-mute">{b.manage}</p>
              <details>
                <summary className="cursor-pointer text-sm text-mute hover:text-sub">{b.cancel}</summary>
                <form action={cancelMySubscription} className="mt-3 space-y-3 rounded-2xl bg-soft p-4">
                  <p className="text-sm text-sub">{b.cancelConfirm}</p>
                  <SubmitButton label={b.cancel} pending="..." className="btn-ghost bg-white text-sm" />
                </form>
              </details>
            </div>
          ) : (
            <div className="space-y-3 border-t border-line pt-5">
              {(status === "CANCELLED" || status === "EXPIRED") && <p className="text-sm text-sub">{b.cancelled}</p>}
              {sandbox ? (
                <div role="note" className="rounded-2xl border border-brand/25 bg-brand-soft p-4">
                  <p className="font-semibold text-ink">{b.testTitle}</p>
                  <p className="mt-1 text-sm leading-relaxed text-sub">{b.test}</p>
                </div>
              ) : (
                !status && <p className="text-sm text-sub">{b.trialNote}</p>
              )}
              {ready && (!sandbox || owner) ? (
                <>
                  {sandbox && <p className="text-xs font-semibold text-brand">{b.ownerTest}</p>}
                  <PayPalSubscribe clientId={paypalClientId()} sdkUrl={sdkScriptUrl()} locale={locale} />
                </>
              ) : (
                !sandbox && <p className="text-sm text-mute">{b.notReady}</p>
              )}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
