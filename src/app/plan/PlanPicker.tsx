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
  const [pending, start] = useTransition();

  function load(fn: () => Promise<Plan[] | null>) {
    setFailed(false);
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
      <div className="mt-10" aria-live="polite">
        <p className="font-display text-lg font-bold">{d.loading}</p>
        <p className="mt-1 text-sm text-sub">{d.loadingSub}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="card h-56 animate-pulse bg-soft/60" />
          ))}
        </div>
      </div>
    );
  }

  if (!plans) {
    return (
      <div className="card mt-10 space-y-4">
        <p className="text-sub">{d.error}</p>
        <button className="btn-primary" onClick={() => load(getOrCreatePlans)}>{d.retry}</button>
      </div>
    );
  }

  return (
    <>
      <ol className="mt-10 grid gap-4 sm:grid-cols-2">
        {plans.map((p, i) => (
          <li key={p.track} className={`card flex flex-col ${i === chosenIndex ? "ring-2 ring-brass" : ""}`}>
            <p className="text-xs tracking-[0.16em] text-brand uppercase">
              {String(i + 1).padStart(2, "0")} · {d.tracks[p.track]}
            </p>
            <h2 className="font-display mt-3 text-xl leading-snug font-bold">{p.title}</h2>
            <p className="mt-2 text-sm text-sub">{p.summary}</p>
            <ol className="mt-4 space-y-1.5 text-sm">
              {p.steps.map((s, k) => (
                <li key={k} className="flex gap-2">
                  <span className="text-mute tabular-nums">{k + 1}.</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-xl bg-soft px-3 py-2 text-sm">
              <span className="mr-1 font-semibold">{d.firstWeek}</span>
              {p.firstWeek}
            </p>
            <form action={choosePlan} className="mt-auto pt-5">
              <input type="hidden" name="index" value={i} />
              <ChooseButton label={d.choose} busy={d.choosing} />
            </form>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <button className="text-sub underline-offset-4 hover:text-ink hover:underline" onClick={() => load(regeneratePlans)}>
          {d.regenerate}
        </button>
        <Link href="/" className="text-sub underline-offset-4 hover:text-ink hover:underline">{d.skip}</Link>
      </div>
      <p className="mt-4 text-xs text-mute">{d.note}</p>
    </>
  );
}

function ChooseButton({ label, busy }: { label: string; busy: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn-primary w-full" disabled={pending}>
      {pending ? busy : label}
    </button>
  );
}
