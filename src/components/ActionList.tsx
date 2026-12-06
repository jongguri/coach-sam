"use client";

import { useTransition } from "react";
import { updateActionStatus } from "@/app/actions";
import type { ActionItem, Locale } from "@/lib/types";
import { t } from "@/lib/i18n";

export function ActionList({ items, emptyText, locale }: { items: ActionItem[]; emptyText: string; locale: Locale }) {
  const [pending, start] = useTransition();
  const d = t(locale);
  if (items.length === 0) return <p className="text-sm text-mute">{emptyText}</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((a) => {
        const done = a.status === "done";
        const dropped = a.status === "dropped";
        return (
          <li key={a.id} className="flex items-start gap-3 py-3">
            <button
              aria-label={done ? d.actions.undo : d.actions.markDone}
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
                {a.due_date ? d.common.deadline(a.due_date) : d.common.noDeadline}
                {a.reflection ? ` · ${d.common.reflection(a.reflection)}` : ""}
              </p>
            </div>
            {a.status === "open" && (
              <button
                disabled={pending}
                onClick={() => start(() => updateActionStatus(a.id, "dropped"))}
                className="text-xs text-mute hover:text-sub"
              >
                {d.actions.drop}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
