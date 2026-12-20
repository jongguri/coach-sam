"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { choosePlan, getOrCreatePlans, regeneratePlans } from "./actions";
import { to } from "@/lib/i18n-onboard";
import { methodName } from "@/lib/methods";
import type { PlanSet } from "@/lib/plans";
import type { Locale } from "@/lib/types";
import { useBottomScrollPadding } from "@/lib/use-scroll-padding";

export function PlanPicker({ locale, initial, chosenIndex }: { locale: Locale; initial: PlanSet | null; chosenIndex: number }) {
  const d = to(locale).plan;
  const [plans, setPlans] = useState<PlanSet | null>(initial);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState(chosenIndex);
  const [pending, start] = useTransition();
  useBottomScrollPadding("calc(6rem + env(safe-area-inset-bottom))");

  function load(fn: () => Promise<PlanSet | null>) {
    setFailed(false);
    setPicked(-1);
    start(async () => {
      const r = await fn().catch(() => null);
      if (r) setPlans(r);
      else setFailed(true);
    });
  }

  // 처음 들어오면 저장된 플랜이 없을 때만 새로 만들어요.
  useEffect(() => {
    if (initial) return;
    start(async () => {
      const r = await getOrCreatePlans().catch(() => null);
      if (r) setPlans(r);
      else setFailed(true);
    });
  }, [initial]);

  if (pending || (!plans && !failed)) {
    return (
      <div className="relative z-10 -mt-10 rounded-[22px] border border-line bg-white p-5 sm:p-7" aria-live="polite">
        <p className="font-display text-lg font-bold">{d.loading}</p>
        <p className="mt-1 text-sm text-sub">{d.loadingSub}</p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-[20px] bg-soft/70" />
          ))}
        </div>
      </div>
    );
  }

  if (!plans) {
    return (
      <div className="card relative z-10 -mt-10 space-y-4" role="alert">
        <p className="font-semibold text-ink">{d.error}</p>
        <p className="text-sm text-sub">{d.errorLead}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button className="btn-primary" onClick={() => load(getOrCreatePlans)}>{d.retry}</button>
          <Link href="/coach" className="btn-ghost">{d.skipToCoach}</Link>
        </div>
      </div>
    );
  }

  const sel = picked >= 0 ? plans.plans[picked] : null;

  return (
    <div className="mt-8">
      <div className="relative z-10 -mt-14 mb-8 rounded-[22px] border border-line bg-white p-5 shadow-[0_18px_40px_-24px_rgba(23,18,14,0.35)] sm:p-7">
        <p className="eyebrow">{d.diagnosis}</p>
        <p className="font-display mt-2 text-[1.2rem] leading-snug font-bold text-ink sm:text-[1.45rem]">{plans.diagnosis}</p>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4" role="radiogroup" aria-label={d.title}>
        {plans.plans.map((p, i) => {
          const on = i === picked;
          return (
            <li key={p.method}>
              <button
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setPicked(i)}
                className={`relative flex h-full min-h-32 w-full cursor-pointer flex-col rounded-[20px] border p-4 text-left transition sm:min-h-40 sm:p-6 ${
                  on ? "border-wine bg-wine text-paper shadow-[0_18px_40px_-20px_rgba(59,14,23,0.7)]" : "border-line bg-white hover:-translate-y-0.5 hover:border-ink/40 hover:shadow-md"
                }`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className={`font-display text-[1.6rem] leading-none font-bold sm:text-[2rem] ${on ? "text-brass" : "text-line"}`} aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    aria-hidden
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${on ? "border-brass bg-brass text-wine" : "border-line"}`}
                  >
                    {on && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    )}
                  </span>
                </span>
                <span className={`mt-3 text-[0.68rem] font-semibold tracking-[0.12em] uppercase sm:text-[0.72rem] ${on ? "text-brass" : "text-brand"}`}>
                  {methodName(p.method, locale)}
                </span>
                <span className="font-display mt-1.5 text-[1.02rem] leading-snug font-bold sm:text-[1.3rem]">{p.question}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {sel ? (
        <div className="mt-4 rounded-[20px] border border-brand/20 bg-brand-soft px-4 py-4 text-sm sm:px-6 sm:py-5">
          <p className="font-display text-base font-bold">{sel.title}</p>
          <p className="mt-1 text-sub">{sel.why}</p>
          <p className="mt-2.5">
            <span className="mr-1 font-semibold">{d.firstWeek}</span>
            {sel.firstMove}
          </p>
        </div>
      ) : null}

      <div className="plan-cta sticky bottom-[calc(1rem+env(safe-area-inset-bottom))] z-10 mt-5">
        {sel ? (
          <form action={choosePlan}>
            <input type="hidden" name="index" value={picked} />
            <ChooseButton label={d.choose} busy={d.choosing} />
          </form>
        ) : (
          <p className="rounded-full border border-line bg-paper/95 py-3.5 text-center text-sm text-sub backdrop-blur">{d.pick}</p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <button className="min-h-11 cursor-pointer text-sub underline-offset-4 hover:text-ink hover:underline" onClick={() => load(regeneratePlans)}>
          {d.regenerate}
        </button>
        <Link href="/coach" className="text-sub underline-offset-4 hover:text-ink hover:underline">{d.skip}</Link>
      </div>
      <p className="mt-4 text-xs text-mute">{d.note}</p>
    </div>
  );
}

function ChooseButton({ label, busy }: { label: string; busy: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn-primary w-full shadow-lg" disabled={pending}>
      {pending ? busy : label}
    </button>
  );
}
