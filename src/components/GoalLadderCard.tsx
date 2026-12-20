import Link from "next/link";
import { reviewWeeklyGoal, saveThisWeekGoal } from "@/app/actions";
import { t } from "@/lib/i18n";
import { weekLabel } from "@/lib/week";
import type { GoalLadder } from "@/lib/goals";
import type { Locale, WeeklyGoal } from "@/lib/types";

const DOT: Record<WeeklyGoal["status"], string> = {
  active: "border border-brand bg-transparent",
  achieved: "bg-wine",
  partial: "bg-brass",
  missed: "bg-line",
};
function Dot({ status }: { status: WeeklyGoal["status"] }) {
  return <span aria-hidden className={`mt-[0.45em] inline-block h-2 w-2 shrink-0 rounded-full ${DOT[status]}`} />;
}
function fmtDate(iso: string, locale: Locale) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(locale === "en" ? "en-US" : "ko-KR", { year: "numeric", month: "short", day: "numeric" });
}

function daysUntil(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const target = Date.UTC(y, m - 1, d);
  const now = new Date(Date.now() + 9 * 3600 * 1000); // 한국 시간 기준 오늘
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((target - today) / 86400000);
}

function ResultForm({ goal, locale }: { goal: WeeklyGoal; locale: Locale }) {
  const d = t(locale);
  return (
    <form action={reviewWeeklyGoal} className="mt-3 flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={goal.id} />
      <input name="result_value" defaultValue={goal.result_value ?? ""} placeholder={d.ladder.resultPh} className="input w-auto flex-1 py-2 text-sm" />
      {(["achieved", "partial", "missed"] as const).map((st) => (
        <button key={st} name="status" value={st} className="min-h-10 cursor-pointer rounded-full border border-line bg-white px-3.5 py-2 text-sm text-ink hover:border-ink">
          {d.weekStatus[st]}
        </button>
      ))}
    </form>
  );
}

export function GoalLadderCard({ ladder, locale, hideUltimate = false }: { ladder: GoalLadder; locale: Locale; hideUltimate?: boolean }) {
  const d = t(locale);
  const L = ladder;
  const u = L.ultimate;
  const past = L.history.filter((w) => w.week_start < L.currentWeek).slice(0, 8);
  const reviewed = past.filter((w) => w.status !== "active");
  const hits = reviewed.filter((w) => w.status === "achieved").length;

  return (
    <section className="card space-y-5">
      {u && !hideUltimate && (
        <div>
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold text-brand">{d.ladder.ultimate}</p>
            <Link href="/goals" className="link shrink-0 text-sm">
              {d.ladder.editGoals}
            </Link>
          </div>
          <p className="mt-1 text-xl font-bold leading-snug">{u.title}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-sub">
            {(u.metric || u.current_value || u.target_value) && (
              <span>
                {[u.metric, u.current_value && d.common.current(u.current_value), u.target_value && d.common.target(u.target_value)]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            )}
            {u.deadline && (
              <span className="rounded-full bg-soft px-2.5 py-0.5 text-xs whitespace-nowrap text-sub">
                {fmtDate(u.deadline, locale)} · {d.ladder.daysLeft(daysUntil(u.deadline))}
              </span>
            )}
          </div>
        </div>
      )}

      {L.unreviewed && (
        <div className="rounded-2xl border-2 border-dashed border-line p-4">
          <p className="font-medium">{d.ladder.review(L.unreviewed.title)}</p>
          <ResultForm goal={L.unreviewed} locale={locale} />
        </div>
      )}

      <div className="rounded-2xl border border-brand/20 bg-brand-soft p-5">
        <p className="text-sm font-semibold text-brand">{d.ladder.thisWeek(weekLabel(L.currentWeek, locale))}</p>
        {L.thisWeek ? (
          <>
            <p className="font-display mt-2 flex gap-2.5 text-[1.3rem] leading-snug font-bold">
              <Dot status={L.thisWeek.status} />
              {L.thisWeek.title}
            </p>
            {(L.thisWeek.target_value || L.thisWeek.result_value) && (
              <p className="text-sm text-sub">
                {[L.thisWeek.target_value && d.common.target(L.thisWeek.target_value), L.thisWeek.result_value && `→ ${L.thisWeek.result_value}`]
                  .filter(Boolean)
                  .join(" ")}
              </p>
            )}
            {L.thisWeek.status === "active" ? (
              <details className="mt-2">
                <summary className="mt-1 inline-flex min-h-10 cursor-pointer items-center rounded-full border border-brand/30 bg-white/70 px-4 text-sm font-medium text-brand hover:border-brand">{d.ladder.markResult}</summary>
                <ResultForm goal={L.thisWeek} locale={locale} />
              </details>
            ) : (
              <p className="mt-1 text-sm text-sub">{d.weekStatus[L.thisWeek.status]}</p>
            )}
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-sub">{d.ladder.noWeek}</p>
            <form action={saveThisWeekGoal} className="mt-3 space-y-2">
              <input name="week_title" required className="input bg-white" placeholder={d.goals.weekPh} />
              <div className="flex gap-2">
                <input name="week_target" className="input flex-1 bg-white" placeholder={d.goals.weekTargetPh} />
                <button className="btn-primary shrink-0 px-4">{d.ladder.setWeek}</button>
              </div>
            </form>
          </>
        )}
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm font-semibold text-sub">{d.ladder.history}</p>
          {reviewed.length > 0 && <p className="text-sm text-sub">{d.ladder.rate(hits, reviewed.length)}</p>}
        </div>
        {past.length === 0 ? (
          <p className="mt-1 text-sm text-mute">{d.ladder.historyEmpty}</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {past.map((w) => (
              <li key={w.id} className="flex gap-2 text-sm">
                <Dot status={w.status} />
                <span className="shrink-0 text-mute">{weekLabel(w.week_start, locale)}</span>
                <span className="flex-1">
                  {w.title}
                  {w.result_value && <span className="text-mute"> → {w.result_value}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-mute">{d.ladder.autoNote}</p>
      </div>
    </section>
  );
}
