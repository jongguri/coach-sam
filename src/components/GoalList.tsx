"use client";

import { useRef, useState, useTransition } from "react";
import { createGoal, updateGoalStatus } from "@/app/actions";
import { GOAL_CATEGORIES } from "@/lib/coach/business";
import type { Goal, GoalCategory } from "@/lib/types";

const CATS = Object.entries(GOAL_CATEGORIES) as [GoalCategory, (typeof GOAL_CATEGORIES)[GoalCategory]][];

export function GoalList({ goals }: { goals: Goal[] }) {
  const [open, setOpen] = useState(goals.length === 0);
  const [cat, setCat] = useState<GoalCategory>("revenue");
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const meta = GOAL_CATEGORIES[cat];

  return (
    <div>
      {goals.length === 0 && !open && <p className="text-sm text-mute">아직 목표가 없어요.</p>}
      <ul className="space-y-2">
        {goals.map((g) => {
          const c = GOAL_CATEGORIES[g.category ?? "other"] ?? GOAL_CATEGORIES.other;
          const nums = [g.current_value && `현재 ${g.current_value}`, g.target_value && `목표 ${g.target_value}`, g.deadline && `~${g.deadline}`].filter(Boolean);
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
                  달성 🎉
                </button>
                <button disabled={pending} className="text-mute" onClick={() => start(() => updateGoalStatus(g.id, "paused"))}>
                  보류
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
          <div className="flex flex-wrap gap-2">
            {CATS.map(([k, c]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCat(k)}
                className={`rounded-full px-3 py-1.5 text-sm ${cat === k ? "bg-brand text-white" : "bg-soft text-sub"}`}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
          <input name="title" required className="input" placeholder={`이루고 싶은 사업 목표 (예: ${meta.example})`} />
          <div className="grid gap-2 sm:grid-cols-2">
            <input key={`m-${cat}`} name="metric" className="input" defaultValue={meta.metric} placeholder="확인할 지표 (예: 월 매출)" />
            <input name="deadline" type="date" className="input" aria-label="기한" />
            <input name="current_value" className="input" placeholder="지금 (예: 3천만원)" />
            <input name="target_value" className="input" placeholder="목표 (예: 5천만원)" />
          </div>
          <input name="description" className="input" placeholder="이 목표가 왜 중요한가요? (선택)" />
          <div className="flex gap-2">
            <button className="btn-primary flex-1 py-2.5">목표 추가</button>
            {goals.length > 0 && (
              <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>
                취소
              </button>
            )}
          </div>
          <p className="text-xs text-mute">숫자가 아직 정확하지 않아도 괜찮아요. 코칭에서 함께 선명하게 만들어요.</p>
        </form>
      ) : (
        <button className="mt-3 text-sm font-medium text-brand" onClick={() => setOpen(true)}>
          + 목표 추가
        </button>
      )}
    </div>
  );
}
