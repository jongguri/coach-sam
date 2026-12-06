"use client";

import { useRef, useState, useTransition } from "react";
import { createGoal, updateGoalStatus } from "@/app/actions";
import { GOAL_CATEGORIES } from "@/lib/coach/business";
import type { Goal, GoalCategory, Locale } from "@/lib/types";
import { t } from "@/lib/i18n";

const CATS = Object.entries(GOAL_CATEGORIES) as [GoalCategory, (typeof GOAL_CATEGORIES)[GoalCategory]][];

export function GoalList({ goals, locale }: { goals: Goal[]; locale: Locale }) {
  const d = t(locale);
  const m = d.milestone;
  const [open, setOpen] = useState(false);
  const [cat, setCat] = useState<GoalCategory>("revenue");
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const meta = d.categories[cat];

  return (
    <div>
      {goals.length === 0 && !open && <p className="text-sm text-mute">{m.empty}</p>}
      <ul className="space-y-2">
        {goals.map((g) => {
          const c = GOAL_CATEGORIES[g.category ?? "other"] ?? GOAL_CATEGORIES.other;
          const nums = [g.current_value && d.common.current(g.current_value), g.target_value && d.common.target(g.target_value), g.deadline && `~${g.deadline}`].filter(Boolean);
          return (
            <li key={g.id} className="flex items-start justify-between gap-3 rounded-2xl bg-soft px-4 py-3">
              <div>
                <p className="font-medium">
                  {c.emoji} {g.title}
                </p>
                {(g.metric || nums.length > 0) && (
                  <p className="mt-0.5 text-sm text-sub">
                    {g.metric}
                    {g.metric && nums.length > 0 && " · "}
                    {nums.join(" → ")}
                  </p>
                )}
                {g.description && <p className="mt-0.5 text-sm text-mute">{g.description}</p>}
              </div>
              <div className="flex shrink-0 gap-2 text-xs">
                <button disabled={pending} className="text-brand" onClick={() => start(() => updateGoalStatus(g.id, "achieved"))}>
                  {m.achieved}
                </button>
                <button disabled={pending} className="text-mute" onClick={() => start(() => updateGoalStatus(g.id, "paused"))}>
                  {m.pause}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {open ? (
        <form
          ref={formRef}
          action={async (fd) => {
            await createGoal(fd);
            formRef.current?.reset();
            setOpen(false);
          }}
          className="mt-3 space-y-2"
        >
          <input type="hidden" name="category" value={cat} />
          <input type="hidden" name="level" value="milestone" />
          <div className="flex flex-wrap gap-2">
            {CATS.map(([k, c]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCat(k)}
                className={`rounded-full px-3 py-1.5 text-sm ${cat === k ? "bg-brand text-white" : "bg-soft text-sub"}`}
              >
                {c.emoji} {d.categories[k].label}
              </button>
            ))}
          </div>
          <input name="title" required className="input" placeholder={m.titlePh(meta.example)} />
          <div className="grid gap-2 sm:grid-cols-2">
            <input key={`m-${cat}`} name="metric" className="input" defaultValue={meta.metric} placeholder={m.metricPh} />
            <input name="deadline" type="date" className="input" aria-label={d.goals.deadline} />
            <input name="current_value" className="input" placeholder={m.currentPh} />
            <input name="target_value" className="input" placeholder={m.targetPh} />
          </div>
          <input name="description" className="input" placeholder={m.whyPh} />
          <div className="flex gap-2">
            <button className="btn-primary flex-1 py-2.5">{m.addBtn}</button>
            {goals.length > 0 && (
              <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>
                {d.common.cancel}
              </button>
            )}
          </div>
          <p className="text-xs text-mute">{m.tip}</p>
        </form>
      ) : (
        <button className="mt-3 text-sm font-medium text-brand" onClick={() => setOpen(true)}>
          {m.add}
        </button>
      )}
    </div>
  );
}
