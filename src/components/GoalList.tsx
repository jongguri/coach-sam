"use client";

import { useRef, useState, useTransition } from "react";
import { createGoal, updateGoalStatus } from "@/app/actions";
import type { Goal } from "@/lib/types";

export function GoalList({ goals }: { goals: Goal[] }) {
  const [open, setOpen] = useState(goals.length === 0);
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div>
      {goals.length === 0 && !open && <p className="text-sm text-mute">아직 목표가 없어요.</p>}
      <ul className="space-y-2">
        {goals.map((g) => (
          <li key={g.id} className="flex items-start justify-between gap-3 rounded-2xl bg-soft px-4 py-3">
            <div>
              <p className="font-medium">{g.title}</p>
              {g.description && <p className="mt-0.5 text-sm text-sub">{g.description}</p>}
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
        ))}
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
          <input name="title" required className="input" placeholder="이루고 싶은 것 (예: 올해 안에 이직하기)" />
          <input name="description" className="input" placeholder="왜 중요한가요? (선택)" />
          <div className="flex gap-2">
            <button className="btn-primary flex-1 py-2.5">목표 추가</button>
            {goals.length > 0 && (
              <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>
                취소
              </button>
            )}
          </div>
          <p className="text-xs text-mute">목표가 아직 흐릿해도 괜찮아요. 코칭 세션에서 함께 선명하게 만들 수 있어요.</p>
        </form>
      ) : (
        <button className="mt-3 text-sm font-medium text-brand" onClick={() => setOpen(true)}>
          + 목표 추가
        </button>
      )}
    </div>
  );
}
