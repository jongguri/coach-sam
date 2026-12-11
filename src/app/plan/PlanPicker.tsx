"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { choosePlan, getOrCreatePlans, regeneratePlans } from "./actions";
import { to } from "@/lib/i18n-onboard";
import type { Plan } from "@/lib/plans";
import type { Locale } from "@/lib/types";

export function PlanPicker({ locale, initial, chosenIndex }: { locale: Locale; initial: Plan[] | null; chosenIndex: number }) {
  const d = to(locale).plan;
  const [plans, setPlans] = useState<Plan[] | null>(initial);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState(chosenIndex);
  const [pending, start] = useTransition();

  function load(fn: () => Promise<Plan[] | null>) {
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
      <div className="mt-8" aria-live="polite">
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
      <div className="card mt-8 space-y-4">
        <p className="text-sub">{d.error}</p>
        <button className="btn-primary" onClick={() => load(getOrCreatePlans)}>{d.retry}</button>
      </div>
    );
  }

  const sel = picked >= 0 ? plans[picked] : null;

  return (
    <div className="mt-8">
      <ul className="grid grid-cols-2 gap-3 sm:gap-4" role="radiogroup" aria-label={d.title}>
        {plans.map((p, i) => {
          const on = i === picked;
          return (
            <li key={p.track}>
              <button
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setPicked(i)}
                className={`flex h-full min-h-32 w-full flex-col rounded-[20px] border p-4 text-left transition sm:p-5 ${
                  on ? "border-wine bg-wine text-paper shadow-lg" : "border-line bg-white/70 hover:border-ink/40"
                }`}
              >
                <span className={`text-[0.68rem] tracking-[0.14em] uppercase ${on ? "text-brass" : "text-brand"}`}>
                  {String(i + 1).padStart(2, "0")} · {d.tracks[p.track]}
                </span>
                <span className="font-display mt-2 text-[1.05rem] leading-snug font-bold sm:text-xl">{p.title}</span>
                <span className={`mt-1.5 line-clamp-3 text-[0.8rem] leading-snug sm:text-sm ${on ? "text-paper/80" : "text-sub"}`}>
                  {p.summary}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {sel ? (
        <details className="mt-4 rounded-[20px] bg-soft px-4 py-3 text-sm sm:px-5">
          <summary className="cursor-pointer font-semibold">{d.details(sel.title)}</summary>
          <ol className="mt-3 space-y-1.5">
            {sel.steps.map((s, k) => (
              <li key={k} className="flex gap-2">
                <span className="text-mute tabular-nums">{k + 1}.</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3">
            <span className="mr-1 font-semibold">{d.firstWeek}</span>
            {sel.firstWeek}
          </p>
        </details>
      ) : null}

      <div className="sticky bottom-4 z-10 mt-5">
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
        <button className="text-sub underline-offset-4 hover:text-ink hover:underline" onClick={() => load(regeneratePlans)}>
          {d.regenerate}
        </button>
        <Link href="/" className="text-sub underline-offset-4 hover:text-ink hover:underline">{d.skip}</Link>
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
