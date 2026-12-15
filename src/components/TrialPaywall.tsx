"use client";

import Image from "next/image";
import Link from "next/link";
import { PayPalSubscribe } from "@/app/billing/PayPalSubscribe";
import { to } from "@/lib/i18n-onboard";
import type { Locale } from "@/lib/types";

/** 무료 체험 2분이 끝나 통화를 멈췄을 때 덮는 결제 안내. 결제가 승인되면 onApproved 로 통화를 이어가요. */
export function TrialPaywall({
  locale,
  coach,
  paypal,
  onApproved,
  onEnd,
}: {
  locale: Locale;
  coach: { name: string; photo: string } | null;
  paypal: { clientId: string; sdkUrl: string } | null;
  onApproved: () => void;
  onEnd: () => void;
}) {
  const o = to(locale).trial;
  const name = coach?.name ?? "FounderCoach";
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="paywall-title" className="absolute inset-0 z-10 flex flex-col items-center justify-center overflow-y-auto bg-wine px-6 py-8 text-center text-paper">
        {coach && (
          <Image src={coach.photo} alt="" width={88} height={88} className="h-[88px] w-[88px] rounded-full object-cover ring-2 ring-brass" />
        )}
        <h2 id="paywall-title" className="font-display mt-4 text-2xl leading-snug font-bold">{o.pausedTitle(name)}</h2>
        <p className="mt-2 max-w-sm text-sm text-paper/80">{o.pausedLead}</p>
        <ul className="mt-5 space-y-1.5 text-left text-sm">
          {o.points.map((p) => (
            <li key={p} className="flex gap-2">
              <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-brass" />
              {p}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm font-semibold text-brass">{o.offer}</p>
        <div className="mt-4 w-full max-w-xs rounded-2xl bg-paper p-4 text-ink">
          {paypal ? (
            <PayPalSubscribe clientId={paypal.clientId} sdkUrl={paypal.sdkUrl} locale={locale} onApproved={onApproved} />
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-sub">{o.notReady}</p>
              <Link href="/billing" className="btn-primary inline-block">{o.billingLink}</Link>
            </div>
          )}
        </div>
        <button className="mt-4 text-sm text-paper/70 underline-offset-4 hover:text-paper hover:underline" onClick={onEnd}>
          {o.end}
        </button>
      </div>
  );
}
