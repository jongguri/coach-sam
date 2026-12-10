"use client";

import { useEffect, useRef, useState, useTransition, type KeyboardEvent, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { findBusiness, saveGoalLadder } from "@/app/actions";
import { Wordmark } from "@/components/Wordmark";
import type { Dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

type Values = {
  display_name: string;
  business_name: string;
  industry: string;
  ultimate_title: string;
  ultimate_metric: string;
  ultimate_current: string;
  ultimate_target: string;
  ultimate_deadline: string;
  week_title: string;
  week_target: string;
};

type StepId = "name" | "biz" | "confirm" | "goal" | "numbers" | "week";
const STEPS: StepId[] = ["name", "biz", "confirm", "goal", "numbers", "week"];

/**
 * 첫 목표 설정: 한 화면에 질문 하나씩, 부드럽게 넘어가요.
 * 입력값은 상태로 들고 있다가 마지막에 숨은 필드로 saveGoalLadder 에 한 번에 보내요.
 */
export function GoalWizard({
  locale,
  g,
  savingLabel,
  weekLabel,
  initial,
  fromGoalId,
}: {
  locale: Locale;
  g: Dict["goals"];
  savingLabel: string;
  weekLabel: string;
  initial: Values;
  fromGoalId?: string;
}) {
  const w = g.wizard;
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [v, setV] = useState<Values>(initial);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ website: string; ok: boolean; manual: boolean } | null>(null);
  const [error, setError] = useState("");
  const [looking, startLookup] = useTransition();
  const stage = useRef<HTMLDivElement>(null);
  const id = STEPS[step];
  const last = step === STEPS.length - 1;

  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    setV((p) => ({ ...p, [k]: e.target.value }));
    setError("");
  };

  // 화면이 바뀌면 첫 입력칸에 커서를 둬요.
  useEffect(() => {
    const el = stage.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea");
    el?.focus({ preventScroll: true });
  }, [step, looking]);

  function go(to: number) {
    setDir(to > step ? "next" : "prev");
    setError("");
    setStep(Math.max(0, Math.min(STEPS.length - 1, to)));
  }

  function lookup() {
    const q = query.trim();
    if (!q) return manual();
    startLookup(async () => {
      const r = await findBusiness(q, locale).catch(() => null);
      setV((p) => ({
        ...p,
        business_name: r?.business_name || p.business_name || q,
        industry: r?.industry || p.industry,
      }));
      setFound({ website: r?.website ?? "", ok: Boolean(r?.industry), manual: false });
      go(STEPS.indexOf("confirm"));
    });
  }

  function manual() {
    setFound({ website: "", ok: false, manual: true });
    go(STEPS.indexOf("confirm"));
  }

  /** 지금 화면을 넘어가도 되는지 */
  function valid(): boolean {
    if (id === "goal" && !v.ultimate_title.trim()) return fail();
    if (id === "week" && !v.week_title.trim()) return fail();
    return true;
  }
  function fail() {
    setError(w.required);
    return false;
  }

  function next() {
    if (id === "biz") return lookup();
    if (valid()) go(step + 1);
  }

  function onKeyDown(e: KeyboardEvent<HTMLFormElement>) {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    const tag = (e.target as HTMLElement).tagName;
    if (tag !== "INPUT" && tag !== "TEXTAREA") return;
    e.preventDefault();
    if (last) {
      if (valid()) e.currentTarget.requestSubmit();
    } else {
      next();
    }
  }

  const progress = ((step + (looking ? 0.5 : 0)) / (STEPS.length - 1)) * 100;

  return (
    <form
      action={saveGoalLadder}
      onKeyDown={onKeyDown}
      onSubmit={(e) => {
        if (!valid()) e.preventDefault();
      }}
      className="flex min-h-[100dvh] flex-col bg-paper text-ink"
    >
      <input type="hidden" name="welcome" value="1" />
      {fromGoalId && <input type="hidden" name="from_goal_id" value={fromGoalId} />}
      {(Object.keys(v) as (keyof Values)[]).map((k) => (
        <input key={k} type="hidden" name={k} value={v[k]} />
      ))}

      {/* 위: 이전 · 진행 */}
      <div className="sticky top-0 z-10 bg-paper/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-xl items-center justify-between px-5">
          {step > 0 ? (
            <button type="button" onClick={() => go(step - 1)} disabled={looking} className="-ml-2 flex h-10 items-center gap-1 rounded-full px-2 text-sm text-sub transition hover:text-ink disabled:opacity-40">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {w.back}
            </button>
          ) : (
            <span className="text-[0.8rem] text-ink"><Wordmark /></span>
          )}
          <span className="text-xs tabular-nums tracking-[0.2em] text-mute">
            {String(step + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}
          </span>
        </div>
        <div className="h-[2px] w-full bg-line/70">
          <div className="h-full bg-wine transition-[width] duration-700 ease-[var(--ease-out-quint)]" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* 가운데: 질문 하나 */}
      <div ref={stage} key={looking ? "looking" : id} className={`mx-auto w-full max-w-xl flex-1 px-6 pt-[9vh] sm:pt-[14vh] ${dir === "next" ? "step-next" : "step-prev"}`}>
        {looking ? (
          <Looking label={w.finding} query={query} />
        ) : (
          <>
            {id === "name" && (
              <Q title={w.nameQ} hint={w.nameHint}>
                <input value={v.display_name} onChange={set("display_name")} placeholder={g.namePh} className="wz-input" autoComplete="nickname" enterKeyHint="next" />
              </Q>
            )}

            {id === "biz" && (
              <Q title={w.bizQ} hint={w.bizHint}>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={w.bizPh}
                  className="wz-input"
                  autoComplete="organization"
                  autoCapitalize="none"
                  enterKeyHint="search"
                />
              </Q>
            )}

            {id === "confirm" && (
              <Q title={found?.ok ? w.confirmQ : w.bizQ} hint={found?.manual ? w.manualHint : found?.ok ? w.confirmHint : w.missHint}>
                {found?.website && (
                  <a href={found.website} target="_blank" rel="noreferrer noopener" className="mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-sub hover:text-ink">
                    <span className="text-mute">{w.source}</span>
                    <span className="truncate">{found.website.replace(/^https?:\/\/(www\.)?/, "")}</span>
                  </a>
                )}
                <label className="block">
                  <span className="wz-label">{w.bizNameLabel}</span>
                  <input value={v.business_name} onChange={set("business_name")} placeholder={w.bizNamePh} className="wz-input" autoComplete="organization" enterKeyHint="next" />
                </label>
                <label className="mt-7 block">
                  <span className="wz-label">{w.industryLabel}</span>
                  <textarea value={v.industry} onChange={set("industry")} placeholder={g.bizPh} rows={2} className="wz-input resize-none" enterKeyHint="next" />
                </label>
              </Q>
            )}

            {id === "goal" && (
              <Q title={w.goalQ} hint={g.ultimateHint}>
                <textarea value={v.ultimate_title} onChange={set("ultimate_title")} placeholder={g.ultimatePh} rows={2} className="wz-input resize-none" enterKeyHint="next" />
              </Q>
            )}

            {id === "numbers" && (
              <Q title={w.numbersQ} hint={w.numbersHint}>
                <div className="grid grid-cols-2 gap-x-5 gap-y-7">
                  <label className="col-span-2 block">
                    <span className="wz-label">{g.metric}</span>
                    <input value={v.ultimate_metric} onChange={set("ultimate_metric")} placeholder={g.metricPh} className="wz-input wz-sm" enterKeyHint="next" />
                  </label>
                  <label className="block">
                    <span className="wz-label">{g.currentPh.split(" (")[0]}</span>
                    <input value={v.ultimate_current} onChange={set("ultimate_current")} placeholder={g.currentPh.match(/\((.*)\)/)?.[1] ?? ""} className="wz-input wz-sm" enterKeyHint="next" />
                  </label>
                  <label className="block">
                    <span className="wz-label">{g.targetPh.split(" (")[0]}</span>
                    <input value={v.ultimate_target} onChange={set("ultimate_target")} placeholder={g.targetPh.match(/\((.*)\)/)?.[1] ?? ""} className="wz-input wz-sm" enterKeyHint="next" />
                  </label>
                  <label className="col-span-2 block">
                    <span className="wz-label">{g.deadline}</span>
                    <input type="date" value={v.ultimate_deadline} onChange={set("ultimate_deadline")} className="wz-input wz-sm" />
                  </label>
                </div>
              </Q>
            )}

            {id === "week" && (
              <Q title={w.weekQ} hint={g.weekHint} kicker={weekLabel}>
                <textarea value={v.week_title} onChange={set("week_title")} placeholder={g.weekPh} rows={2} className="wz-input resize-none" enterKeyHint="done" />
                <input value={v.week_target} onChange={set("week_target")} placeholder={g.weekTargetPh} className="wz-input wz-sm mt-6" enterKeyHint="done" />
              </Q>
            )}

            {error && <p className="mt-4 text-sm text-brand" role="alert">{error}</p>}
          </>
        )}
      </div>

      {/* 아래: 다음 버튼 */}
      <div className="sticky bottom-0 bg-gradient-to-t from-paper via-paper to-paper/0 pt-6 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto w-full max-w-xl space-y-2 px-6">
          {last ? (
            <Submit label={g.submitFirst} pending={savingLabel} />
          ) : (
            <button type="button" onClick={next} disabled={looking} className="btn-primary w-full disabled:opacity-60">
              {id === "biz" && query.trim() ? w.find : w.next}
            </button>
          )}
          {id === "biz" && !looking && (
            <button type="button" onClick={manual} className="block w-full py-2 text-sm text-sub hover:text-ink">{w.manual}</button>
          )}
          {id === "numbers" && (
            <button type="button" onClick={() => go(step + 1)} className="block w-full py-2 text-sm text-sub hover:text-ink">{w.skip}</button>
          )}
        </div>
      </div>
    </form>
  );
}

function Q({ title, hint, kicker, children }: { title: string; hint?: string; kicker?: string; children: ReactNode }) {
  return (
    <section>
      {kicker && <p className="mb-3 text-xs tracking-[0.18em] text-brand uppercase">{kicker}</p>}
      <h1 className="font-display text-[1.85rem] leading-[1.2] font-bold text-balance sm:text-[2.35rem]">{title}</h1>
      {hint && <p className="mt-3 text-[0.95rem] leading-relaxed text-sub">{hint}</p>}
      <div className="mt-9">{children}</div>
    </section>
  );
}

function Looking({ label, query }: { label: string; query: string }) {
  return (
    <section aria-live="polite">
      <div className="mb-8 flex gap-1.5" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="wz-dot h-2 w-2 rounded-full bg-wine" style={{ animationDelay: `${i * 160}ms` }} />
        ))}
      </div>
      <h1 className="font-display text-[1.85rem] leading-[1.2] font-bold sm:text-[2.35rem]">{label}</h1>
      <p className="mt-3 truncate text-sub">{query}</p>
    </section>
  );
}

function Submit({ label, pending: pendingLabel }: { label: string; pending: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn-primary w-full disabled:opacity-60" disabled={pending}>
      {pending ? pendingLabel : label}
    </button>
  );
}
