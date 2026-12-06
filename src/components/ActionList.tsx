"use client";

import { useTransition } from "react";
import { updateActionStatus } from "@/app/actions";
import type { ActionItem } from "@/lib/types";

export function ActionList({ items, emptyText }: { items: ActionItem[]; emptyText: string }) {
  const [pending, start] = useTransition();
  if (items.length === 0) return <p className="text-sm text-mute">{emptyText}</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((a) => {
        const done = a.status === "done";
        const dropped = a.status === "dropped";
        return (
          <li key={a.id} className="flex items-start gap-3 py-3">
            <button
              aria-label={done ? "완료 취소" : "완료로 표시"}
              disabled={pending}
              onClick={() => start(() => updateActionStatus(a.id, done ? "open" : "done"))}
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-sm transition ${
                done ? "border-brand bg-brand text-white" : "border-line hover:border-brand"
              }`}
            >
              {done ? "✓" : ""}
            </button>
            <div className="flex-1">
              <p className={done || dropped ? "text-mute line-through" : ""}>{a.title}</p>
              <p className="mt-0.5 text-xs text-mute">
                {a.due_date ? `기한 ${a.due_date}` : "기한 없음"}
                {a.reflection ? ` · 회고: ${a.reflection}` : ""}
              </p>
            </div>
            {a.status === "open" && (
              <button
                disabled={pending}
                onClick={() => start(() => updateActionStatus(a.id, "dropped"))}
                className="text-xs text-mute hover:text-sub"
              >
                내려놓기
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
