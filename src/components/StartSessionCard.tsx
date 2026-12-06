"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { startSession } from "@/app/actions";
import { StylePicker } from "./StylePicker";
import type { CoachStyle, Goal } from "@/lib/types";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn-primary w-full text-lg" disabled={pending}>
      {pending ? "세션을 준비하고 있어요..." : label}
    </button>
  );
}

export function StartSessionCard({
  defaultStyle,
  goals,
  hasActive,
  isFirst,
}: {
  defaultStyle: CoachStyle;
  goals: Goal[];
  hasActive: boolean;
  isFirst: boolean;
}) {
  const [style, setStyle] = useState<CoachStyle>(defaultStyle);
  if (hasActive) {
    return (
      <form action={startSession} className="card">
        <h2 className="text-xl font-bold">진행 중인 세션이 있어요</h2>
        <p className="mt-1 text-sub">하던 대화를 이어서 해볼까요?</p>
        <div className="mt-5">
          <SubmitButton label="세션 이어가기" />
        </div>
      </form>
    );
  }
  return (
    <form action={startSession} className="card space-y-5">
      <div>
        <h2 className="text-xl font-bold">{isFirst ? "첫 코칭 세션을 시작해볼까요?" : "이번 주 코칭 세션"}</h2>
        <p className="mt-1 text-sub">오늘은 어떤 코치와 이야기하고 싶으세요?</p>
      </div>
      <StylePicker value={style} onChange={setStyle} compact />
      {goals.length > 0 && (
        <div>
          <label className="mb-2 block text-sm font-medium text-sub">오늘 다루고 싶은 목표 (선택)</label>
          <select name="goal_id" className="input" defaultValue="">
            <option value="">세션에서 자유롭게 정할게요</option>
            {goals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </div>
      )}
      <SubmitButton label="코칭 시작하기" />
    </form>
  );
}
