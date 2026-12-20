"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { findBusiness, saveGoalLadder, signOut } from "@/app/actions";
import { Wordmark } from "@/components/Wordmark";
import { useBottomScrollPadding } from "@/lib/use-scroll-padding";
import type { Dict } from "@/lib/i18n";
import type { BusinessAnalysis } from "@/lib/business-lookup";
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
  hasGoal = false,
}: {
  locale: Locale;
  g: Dict["goals"];
  savingLabel: string;
  weekLabel: string;
  initial: Values;
  fromGoalId?: string;
  /** 이미 최종 목표가 있으면 첫 화면에서 대시보드로 돌아갈 수 있어요. */
  hasGoal?: boolean;
}) {
  const w = g.wizard;
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [v, setV] = useState<Values>(initial);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ website: string; ok: boolean; manual: boolean } | null>(null);
  const [analysis, setAnalysis] = useState<BusinessAnalysis | null>(null);
  const [error, setError] = useState("");
  const [looking, startLookup] = useTransition();
  const stage = useRef<HTMLDivElement>(null);
  // 아래 "다음" 버튼 영역 높이만큼: 입력칸에 포커스하면 그 위로 보이게 해요.
  useBottomScrollPadding("calc(8.5rem + env(safe-area-inset-bottom))");
  const id = STEPS[step];
  const last = step === STEPS.length - 1;
  const stepLabel = w.stepOf.replace("{n}", String(step + 1)).replace("{t}", String(STEPS.length)).replace("{s}", w.steps[step]);

  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    setV((p) => ({ ...p, [k]: e.target.value }));
    setError("");
  };

  // 화면이 바뀌면 첫 입력칸에 커서를 둬요.
  useEffect(() => {
    const el = stage.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea");
    el?.focus({ preventScroll: true });
  }, [step, looking]);

  // 단계마다 브라우저 기록을 하나씩 쌓아서, 폰의 뒤로가기 버튼이 이전 단계로 가게 해요.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const to = typeof e.state?.wz === "number" ? e.state.wz : 0;
      setDir("prev");
      setError("");
      setStep(Math.max(0, Math.min(STEPS.length - 1, to)));
    };
    window.history.replaceState({ ...window.history.state, wz: 0 }, "");
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  function go(to: number) {
    const target = Math.max(0, Math.min(STEPS.length - 1, to));
    if (target < step) {
      window.history.back();
      return;
    }
    setDir("next");
    setError("");
    setStep(target);
    window.history.pushState({ ...window.history.state, wz: target }, "");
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
      setAnalysis(r?.analysis ?? null);
      go(STEPS.indexOf("confirm"));
    });
  }

  function manual() {
    setFound({ website: "", ok: false, manual: true });
    setAnalysis(null);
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

  return (
    <form
      action={saveGoalLadder}
      onKeyDown={onKeyDown}
      onSubmit={(e) => {
        if (!valid()) e.preventDefault();
      }}
      className="wz-form flex min-h-[100dvh] flex-col overflow-x-clip bg-paper text-ink lg:pr-[min(40vw,520px)]"
    >
      <input type="hidden" name="welcome" value="1" />
      {fromGoalId && <input type="hidden" name="from_goal_id" value={fromGoalId} />}
      {analysis && <input type="hidden" name="business_analysis" value={JSON.stringify(analysis)} />}
      {(Object.keys(v) as (keyof Values)[]).map((k) => (
        <input key={k} type="hidden" name={k} value={v[k]} />
      ))}

      {/* 위: 이전 · 진행 */}
      <div className="sticky top-0 z-10 bg-paper/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-xl items-center justify-between px-5">
          {step > 0 ? (
            <button type="button" onClick={() => go(step - 1)} disabled={looking} className="-ml-2 flex h-11 items-center gap-1 rounded-full px-2 text-sm text-sub transition hover:text-ink disabled:opacity-40">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {w.back}
            </button>
          ) : hasGoal ? (
            <Link href="/" className="-ml-2 flex h-11 items-center gap-1 rounded-full px-2 text-sm text-sub transition hover:text-ink">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {w.home}
            </Link>
          ) : (
            <span className="flex items-center gap-3">
              <span className="text-[0.8rem] text-ink"><Wordmark /></span>
            </span>
          )}
          <span className="flex items-center gap-4">
            <span className="text-xs tabular-nums tracking-[0.2em] text-mute">
              {String(step + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}
            </span>
            {step === 0 && !hasGoal && (
              <button type="submit" formAction={signOut} formNoValidate className="h-11 rounded-full px-1 text-sm text-sub transition hover:text-ink">
                {w.exit}
              </button>
            )}
          </span>
        </div>
        <ol className="mx-auto flex w-full max-w-xl gap-1.5 px-5 pb-3" aria-label={stepLabel}>
          {STEPS.map((s, i) => (
            <li key={s} className="min-w-0 flex-1" aria-current={i === step ? "step" : undefined}>
              <span className="block h-1 overflow-hidden rounded-full bg-line">
                <span
                  className="block h-full rounded-full bg-wine transition-[width] duration-700 ease-[var(--ease-out-quint)]"
                  style={{ width: i < step ? "100%" : i === step ? (looking ? "60%" : "35%") : "0%" }}
                />
              </span>
              <span className={`mt-1.5 hidden truncate text-[11px] sm:block ${i === step ? "font-semibold text-ink" : i < step ? "text-sub" : "text-mute"}`}>{w.steps[i]}</span>
            </li>
          ))}
        </ol>
        <p className="sr-only" aria-live="polite">{stepLabel}</p>
      </div>

      {/* 가운데: 질문 하나 */}
      <div ref={stage} key={looking ? "looking" : id} className={`mx-auto w-full max-w-xl flex-1 px-6 pt-[6vh] pb-10 sm:pt-[14vh] ${dir === "next" ? "step-next" : "step-prev"}`}>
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
              <Q title={found?.ok ? w.confirmQ : w.manualQ} hint={found?.manual ? w.manualHint : found?.ok ? w.confirmHint : w.missHint}>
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
                  <AutoTextarea value={v.industry} onChange={set("industry")} placeholder={g.bizPh} className="wz-input resize-none" enterKeyHint="next" />
                </label>
                {analysis && <AnalysisView a={analysis} t={w.analysis} />}
              </Q>
            )}

            {id === "goal" && (
              <Q title={w.goalQ} hint={g.ultimateHint}>
                <AutoTextarea value={v.ultimate_title} onChange={set("ultimate_title")} placeholder={g.ultimatePh} className="wz-input resize-none" enterKeyHint="next" />
              </Q>
            )}

            {(id === "numbers" || id === "week") && v.ultimate_title.trim() && (
              <div className="mb-8 rounded-2xl border border-brand/20 bg-brand-soft px-4 py-3 lg:hidden">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-brand uppercase">{w.preview.goal}</p>
                <p className="font-display mt-1 line-clamp-2 text-[15px] leading-snug font-bold">{v.ultimate_title}</p>
              </div>
            )}

            {id === "numbers" && (
              <Q title={w.numbersQ} hint={w.numbersHint}>
                <Numbers v={v} setV={setV} w={w} locale={locale} />
              </Q>
            )}

            {id === "week" && (
              <Q title={w.weekQ} hint={g.weekHint} kicker={weekLabel}>
                <AutoTextarea value={v.week_title} onChange={set("week_title")} placeholder={g.weekPh} className="wz-input resize-none" enterKeyHint="done" />
                <input value={v.week_target} onChange={set("week_target")} placeholder={g.weekTargetPh} className="wz-input wz-sm mt-6" enterKeyHint="done" />
              </Q>
            )}

            {error && <p className="mt-4 text-sm font-medium text-danger" role="alert">{error}</p>}
          </>
        )}
      </div>

      {/* 데스크톱: 답할수록 채워지는 목표 사다리 */}
      <Preview v={v} step={id} w={w} locale={locale} />

      {/* 아래: 다음 버튼 */}
      <div className="sticky bottom-0 z-10 border-t border-line/80 bg-paper/95 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto w-full max-w-xl space-y-2 px-6">
          {last ? (
            <Submit label={g.submitFirst} pending={savingLabel} />
          ) : (
            <button type="button" onClick={next} disabled={looking} className="btn-primary w-full disabled:opacity-60">
              {id === "biz" && query.trim() ? w.find : w.next}
            </button>
          )}
          {id === "biz" && !looking && (
            <button type="button" onClick={manual} className="block min-h-11 w-full text-sm text-sub hover:text-ink">{w.manual}</button>
          )}
          {id === "numbers" && (
            <button type="button" onClick={() => go(step + 1)} className="block min-h-11 w-full text-sm text-sub hover:text-ink">{w.skip}</button>
          )}
        </div>
      </div>
    </form>
  );
}

/** 데스크톱 오른쪽 와인색 패널: 지금까지의 답을 목표 사다리로 보여줘요. */
function Preview({ v, step, w, locale }: { v: Values; step: StepId; w: Dict["goals"]["wizard"]; locale: Locale }) {
  const p = w.preview;
  const nums = v.ultimate_current || v.ultimate_target
    ? `${v.ultimate_metric ? `${v.ultimate_metric} · ` : ""}${v.ultimate_current || "?"} → ${v.ultimate_target || "?"}`
    : "";
  const deadline = v.ultimate_deadline
    ? new Date(`${v.ultimate_deadline}T00:00:00`).toLocaleDateString(locale === "en" ? "en-US" : "ko-KR", { year: "numeric", month: "long", day: "numeric" })
    : "";
  const rows: { key: string; label: string; value: string; on: boolean; big?: boolean }[] = [
    { key: "name", label: p.name, value: v.display_name, on: step === "name" },
    { key: "biz", label: p.biz, value: [v.business_name, v.industry].filter(Boolean).join(" · "), on: step === "biz" || step === "confirm" },
    { key: "goal", label: p.goal, value: v.ultimate_title, on: step === "goal", big: true },
    { key: "numbers", label: p.numbers, value: [nums, deadline && `${p.deadline} ${deadline}`].filter(Boolean).join("  ·  "), on: step === "numbers" },
    { key: "week", label: p.week, value: [v.week_title, v.week_target].filter(Boolean).join(" · "), on: step === "week" },
  ];
  return (
    <aside aria-hidden className="grain on-dark fixed inset-y-0 right-0 hidden w-[min(40vw,520px)] flex-col justify-center overflow-hidden bg-wine px-12 text-paper lg:flex">
      <svg className="pointer-events-none absolute -right-40 -bottom-40 h-[560px] w-[560px] text-brass/15" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="0.6">
        {[30, 50, 70, 90].map((r) => <circle key={r} cx="100" cy="100" r={r} />)}
      </svg>
      <p className="text-[12px] font-semibold tracking-[0.18em] text-brass uppercase">{p.title}</p>
      <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-paper/80">{p.lead}</p>
      <ol className="relative mt-10 space-y-7 border-l border-paper/20 pl-7">
        {rows.map((r) => (
          <li key={r.key} className="relative">
            <span className={`absolute top-1.5 -left-[33px] h-3 w-3 rounded-full border-2 transition-colors ${r.value ? "border-brass bg-brass" : r.on ? "border-brass bg-wine" : "border-paper/30 bg-wine"}`} />
            <p className={`text-[12px] tracking-[0.12em] uppercase ${r.on ? "text-brass" : "text-paper/60"}`}>{r.label}</p>
            <p className={`mt-1 break-words transition-colors ${r.big ? "font-display text-[1.45rem] leading-snug font-bold" : "text-[15px] leading-relaxed"} ${r.value ? "text-paper" : "text-paper/35"}`}>
              {r.value || p.empty}
            </p>
          </li>
        ))}
      </ol>
    </aside>
  );
}

/** 숫자 화면: 1) 무엇으로 잴지 고르고 2) 지금 → 목표 3) 기한을 버튼으로 */
function Numbers({ v, setV, w, locale }: { v: Values; setV: (f: (p: Values) => Values) => void; w: Dict["goals"]["wizard"]; locale: Locale }) {
  const preset = (w.metricOptions as readonly string[]).includes(v.ultimate_metric);
  const [other, setOther] = useState(Boolean(v.ultimate_metric) && !preset);
  const [pickDate, setPickDate] = useState(false);
  const [months, setMonths] = useState<number | null>(null);
  const put = (k: keyof Values, val: string) => setV((p) => ({ ...p, [k]: val }));
  const metric = v.ultimate_metric.trim() || w.metricFallback;
  const fmt = (iso: string) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString(locale === "en" ? "en-US" : "ko-KR", { year: "numeric", month: "long", day: "numeric" });
  const plusMonths = (n: number) => {
    const d = new Date();
    d.setMonth(d.getMonth() + n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-9">
      <fieldset>
        <legend className="wz-q">{w.metricQ}</legend>
        <div className="flex flex-wrap gap-2">
          {w.metricOptions.map((m) => (
            <Chip key={m} on={!other && v.ultimate_metric === m} onClick={() => { setOther(false); put("ultimate_metric", m); }}>{m}</Chip>
          ))}
          <Chip on={other} onClick={() => { setOther(true); put("ultimate_metric", ""); }}>{w.metricOther}</Chip>
        </div>
        {other && (
          <input autoFocus value={v.ultimate_metric} onChange={(e) => put("ultimate_metric", e.target.value)} placeholder={w.metricOtherPh} className="wz-input wz-sm mt-3" enterKeyHint="next" />
        )}
      </fieldset>

      <fieldset>
        <legend className="wz-q">{w.valuesQ}</legend>
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
          <label className="block min-w-0">
            <span className="wz-label truncate">{w.nowLabel.replace("{m}", metric)}</span>
            <input value={v.ultimate_current} onChange={(e) => put("ultimate_current", e.target.value)} placeholder={locale === "en" ? "$25k" : "3천만원"} className="wz-input wz-sm" enterKeyHint="next" />
          </label>
          <span className="pb-3 text-xl text-mute" aria-hidden>→</span>
          <label className="block min-w-0">
            <span className="wz-label truncate">{w.goalLabel.replace("{m}", metric)}</span>
            <input value={v.ultimate_target} onChange={(e) => put("ultimate_target", e.target.value)} placeholder={locale === "en" ? "$80k" : "1억원"} className="wz-input wz-sm" enterKeyHint="next" />
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend className="wz-q">{w.deadlineQ}</legend>
        <div className="flex flex-wrap gap-2">
          {w.deadlineOptions.map((o) => (
            <Chip key={o.months} on={!pickDate && months === o.months} onClick={() => { setPickDate(false); setMonths(o.months); put("ultimate_deadline", plusMonths(o.months)); }}>{o.label}</Chip>
          ))}
          <Chip on={pickDate} onClick={() => { setPickDate(true); setMonths(null); }}>{w.deadlinePick}</Chip>
        </div>
        {pickDate && (
          <input type="date" value={v.ultimate_deadline} onChange={(e) => put("ultimate_deadline", e.target.value)} className="wz-input wz-sm mt-3" aria-label={w.deadlineQ} />
        )}
        {v.ultimate_deadline && <p className="mt-3 text-sm text-brand">{w.until.replace("{d}", fmt(v.ultimate_deadline))}</p>}
      </fieldset>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-4 py-2 text-[0.95rem] transition-colors [-webkit-tap-highlight-color:transparent] ${on ? "border-ink bg-ink text-paper" : "border-line bg-white/60 text-ink hover:border-ink"}`}
    >
      {children}
    </button>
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

/** 글이 길어지면 칸 안에서 스크롤하지 않고 칸이 아래로 늘어나요. */
export function AutoTextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [props.value]);
  return <textarea ref={ref} rows={1} {...props} className={`${props.className ?? ""} overflow-hidden`} />;
}

/** 찾은 사업을 항목별로 나눠 보여줘요. 찾지 못한 항목은 줄째 빼요. */
export function AnalysisView({ a, t }: { a: BusinessAnalysis; t: Dict["goals"]["wizard"]["analysis"] }) {
  const rows: [string, ReactNode][] = [];
  if (a.category) rows.push([t.category, <span key="c" className="inline-block rounded-full bg-soft px-2.5 py-1 text-[13px]">{a.category}</span>]);
  if (a.value_prop) rows.push([t.valueProp, <span key="v" className="font-display text-[1.05rem] leading-snug font-semibold">{a.value_prop}</span>]);
  if (a.customers) rows.push([t.customers, a.customers]);
  if (a.revenue_model) rows.push([t.revenueModel, a.revenue_model]);
  if (a.strengths.length)
    rows.push([
      t.strengths,
      <ul key="s" className="space-y-1">
        {a.strengths.map((x) => (
          <li key={x} className="flex gap-2">
            <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-brass" />
            {x}
          </li>
        ))}
      </ul>,
    ]);
  if (a.competitors.length)
    rows.push([
      t.competitors,
      <ul key="k" className="flex flex-wrap gap-2">
        {a.competitors.map((c) => {
          const host = c.website.replace(/^https?:\/\/(www\.)?/, "");
          return (
            <li key={c.website}>
              <a href={c.website} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-full border border-line py-1 pr-3 pl-1 text-[13px] hover:border-ink">
                {/* 경쟁사 로고: 사이트 아이콘(파비콘). 못 불러오면 이름 첫 글자 */}
                <Logo host={host} name={c.name} />
                {c.name}
              </a>
            </li>
          );
        })}
      </ul>,
    ]);
  if (!rows.length) return null;
  return (
    <section className="mt-9 border-t border-line pt-6">
      <p className="text-xs tracking-[0.16em] text-brand uppercase">{t.title}</p>
      <dl className="mt-4 space-y-4">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
            <dt className="text-[12px] tracking-[0.06em] text-mute">{k}</dt>
            <dd className="text-[15px] leading-relaxed text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-xs text-mute">{t.note}</p>
    </section>
  );
}

function Logo({ host, name }: { host: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <span className="flex h-6 w-6 items-center justify-center rounded-full bg-soft text-[11px] font-semibold">{name.slice(0, 1).toUpperCase()}</span>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
      alt=""
      width={24}
      height={24}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-6 w-6 rounded-full bg-white object-contain p-0.5"
    />
  );
}
