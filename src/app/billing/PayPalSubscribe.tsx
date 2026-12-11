"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { tm } from "@/lib/i18n-marketing";
import type { Locale } from "@/lib/types";

/* PayPal JS SDK v6 (https://developer.paypal.com/subscriptions/integrate/v6) 의 최소 타입 */
type Session = { start: (opts: { presentationMode: string }, p: Promise<{ subscriptionId: string }>) => Promise<void> };
type SdkInstance = {
  findEligibleMethods: (o: { paymentFlow: string; currencyCode: string }) => Promise<{ isEligible: (m: string) => boolean }>;
  createPayPalSubscriptionPaymentSession: (o: {
    onApprove: (data: { subscriptionId: string; payerId?: string }) => Promise<void> | void;
    onCancel: () => void;
    onError: (e: unknown) => void;
  }) => Session;
};
declare global {
  interface Window {
    paypal?: { createInstance: (o: { clientId: string; components: string[]; pageType: string }) => Promise<SdkInstance> };
  }
}
declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "paypal-button": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { type?: string };
    }
  }
}

function loadSdk(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (window.paypal) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("PayPal SDK load failed"));
    document.head.appendChild(s);
  });
}

async function createSubscription(): Promise<{ subscriptionId: string }> {
  const res = await fetch("/api/paypal/subscriptions", { method: "POST" });
  const data = (await res.json()) as { subscriptionId?: string; error?: string };
  if (!res.ok || !data.subscriptionId) throw new Error(data.error ?? "create_failed");
  return { subscriptionId: data.subscriptionId };
}

export function PayPalSubscribe({
  clientId,
  sdkUrl,
  locale,
  onApproved,
}: {
  clientId: string;
  sdkUrl: string;
  locale: Locale;
  /** 결제 승인 뒤 할 일(예: 멈춘 통화 이어가기). 없으면 화면을 새로 고쳐요. */
  onApproved?: () => void;
}) {
  const d = tm(locale).billing;
  const router = useRouter();
  const buttonRef = useRef<HTMLElement>(null);
  const approvedRef = useRef(onApproved);
  useEffect(() => {
    approvedRef.current = onApproved;
  }, [onApproved]);
  const [state, setState] = useState<"loading" | "ready" | "notEligible" | "working">("loading");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let onClick: (() => void) | null = null;
    const button = buttonRef.current;

    (async () => {
      try {
        await loadSdk(sdkUrl);
        const sdk = await window.paypal!.createInstance({ clientId, components: ["paypal-subscriptions"], pageType: "checkout" });
        const methods = await sdk.findEligibleMethods({ paymentFlow: "RECURRING_PAYMENT", currencyCode: "USD" });
        if (cancelled) return;
        if (!methods.isEligible("paypal")) return setState("notEligible");

        const session = sdk.createPayPalSubscriptionPaymentSession({
          async onApprove({ subscriptionId }) {
            setState("working");
            const res = await fetch("/api/paypal/subscriptions/confirm", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ subscriptionId }),
            });
            setMsg(res.ok ? d.success : d.error);
            if (res.ok && approvedRef.current) approvedRef.current();
            else router.refresh();
          },
          onCancel() {
            setMsg(d.canceledByUser);
          },
          onError(e) {
            console.error("[paypal]", e);
            setMsg(d.error);
          },
        });
        onClick = () => {
          setMsg(null);
          // 팝업이 막히지 않도록 createSubscription() 을 기다리지 않고 Promise 를 그대로 넘겨요 (PayPal 안내).
          session.start({ presentationMode: "auto" }, createSubscription()).catch((e) => {
            console.error("[paypal] start", e);
            setMsg(d.error);
          });
        };
        button?.addEventListener("click", onClick);
        setState("ready");
      } catch (e) {
        console.error("[paypal] init", e);
        if (!cancelled) setMsg(d.error);
      }
    })();

    return () => {
      cancelled = true;
      if (onClick) button?.removeEventListener("click", onClick);
    };
  }, [clientId, sdkUrl, d, router]);

  return (
    <div className="space-y-3">
      <paypal-button ref={buttonRef} type="subscribe" hidden={state !== "ready"} />
      {state === "loading" && !msg && <p className="text-sm text-mute">{d.loading}</p>}
      {state === "notEligible" && <p className="text-sm text-sub">{d.notEligible}</p>}
      {msg && <p className="text-sm text-sub">{msg}</p>}
    </div>
  );
}
