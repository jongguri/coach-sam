"use client";

import { useState, useTransition } from "react";
import { finalizeSession } from "@/app/actions";

export type WrapProposal = {
  summary: string;
  insights: string[];
  action_items: { title: string; due_date: string | null }[];
  reviewed_actions: { id: string; status: "done" | "dropped" | "open"; reflection: string | null; title?: string }[];
};

export function WrapReview({
  sessionId,
  proposal,
  onClose,
}: {
  sessionId: string;
  proposal: WrapProposal;
  onClose: () => void;
}) {
  const [summary, setSummary] = useState(proposal.summary);
  const [insights, setInsights] = useState(proposal.insights.join("\n"));
  const [actions, setActions] = useState(
    proposal.action_items.length ? proposal.action_items : [{ title: "", due_date: null }],
  );
  const [pending, start] = useTransition();

  function updateAction(i: number, patch: Partial<{ title: string; due_date: string | null }>) {
    setActions((prev) => prev.map((a, idx) => (idx === i ? { ...a, ...patch } : a)));
  }

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/30 sm:items-center">
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 sm:rounded-3xl">
        <h2 className="text-xl font-bold">오늘 세션을 정리해요</h2>
        <p className="mt-1 text-sm text-sub">
          대화를 바탕으로 정리했어요. 내 말과 다르면 자유롭게 고쳐주세요. 액션은 내가 정한 것만 남겨요.
        </p>

        <label className="mt-5 block text-sm font-semibold">내가 정한 액션</label>
        <div className="mt-2 space-y-2">
          {actions.map((a, i) => (
            <div key={i} className="flex gap-2">
              <input
                className="input flex-1"
                value={a.title}
                placeholder="다음 세션까지 해볼 것"
                onChange={(e) => updateAction(i, { title: e.target.value })}
              />
              <input
                type="date"
                className="input w-40"
                value={a.due_date ?? ""}
                onChange={(e) => updateAction(i, { due_date: e.target.value || null })}
              />
              <button
                type="button"
                className="text-mute hover:text-sub"
                aria-label="삭제"
                onClick={() => setActions((prev) => prev.filter((_, idx) => idx !== i))}
              >
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-sm font-medium text-brand"
            onClick={() => setActions((prev) => [...prev, { title: "", due_date: null }])}
          >
            + 액션 추가
          </button>
        </div>

        <label className="mt-5 block text-sm font-semibold">알아차린 것 (한 줄에 하나)</label>
        <textarea className="input mt-2 min-h-20" value={insights} onChange={(e) => setInsights(e.target.value)} />

        <label className="mt-5 block text-sm font-semibold">세션 요약</label>
        <textarea className="input mt-2 min-h-28" value={summary} onChange={(e) => setSummary(e.target.value)} />

        {proposal.reviewed_actions.length > 0 && (
          <p className="mt-4 text-xs text-mute">
            지난 액션 {proposal.reviewed_actions.length}개의 진행 상황도 대화 내용대로 함께 기록돼요.
          </p>
        )}

        <div className="mt-6 flex gap-2">
          <button className="btn-ghost" onClick={onClose} disabled={pending}>
            대화 계속하기
          </button>
          <button
            className="btn-primary flex-1"
            disabled={pending}
            onClick={() =>
              start(() =>
                finalizeSession(sessionId, {
                  summary,
                  insights: insights.split("\n"),
                  action_items: actions,
                  reviewed_actions: proposal.reviewed_actions.map(({ id, status, reflection }) => ({ id, status, reflection })),
                }),
              )
            }
          >
            {pending ? "저장 중..." : "저장하고 세션 마치기"}
          </button>
        </div>
      </div>
    </div>
  );
}
