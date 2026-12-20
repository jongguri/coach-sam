"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { PENDING_GOAL_COOKIE, PENDING_GOAL_MAX } from "@/lib/pending-goal";
import { IconArrowUpRight } from "./Icons";

/** 첫 화면의 목표 입력창. 적은 목표를 들고 바로 가입으로 넘어가요. 비어 있으면 이유를 글로 알려줘요. */
export function GoalStart({
  label,
  placeholder,
  cta,
  note,
  error,
}: {
  label: string;
  placeholder: string;
  cta: string;
  note: string;
  error: string;
}) {
  const router = useRouter();
  const id = useId();
  const noteId = `${id}-note`;
  const errId = `${id}-err`;
  const ref = useRef<HTMLInputElement>(null);
  const [goal, setGoal] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [busy, setBusy] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = goal.trim().slice(0, PENDING_GOAL_MAX);
    if (!v) {
      setInvalid(true);
      ref.current?.focus();
      return;
    }
    setBusy(true);
    document.cookie = `${PENDING_GOAL_COOKIE}=${encodeURIComponent(v)}; path=/; max-age=86400; samesite=lax`;
    router.push("/login");
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-[40rem]">
      <label htmlFor={id} className="block text-[15px] font-medium text-paper">
        {label}
      </label>
      <div
        className={`mt-4 flex flex-col gap-2 rounded-[28px] bg-paper/[0.08] p-2 ring-1 backdrop-blur-sm transition-[box-shadow] focus-within:ring-2 focus-within:ring-brass sm:flex-row sm:items-center sm:rounded-full ${
          invalid ? "ring-2 ring-[#f0a58f]" : "ring-paper/25"
        }`}
      >
        <input
          ref={ref}
          id={id}
          value={goal}
          onChange={(e) => {
            setGoal(e.target.value);
            if (invalid && e.target.value.trim()) setInvalid(false);
          }}
          maxLength={PENDING_GOAL_MAX}
          placeholder={placeholder}
          autoComplete="off"
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${errId} ${noteId}` : noteId}
          className="min-w-0 flex-1 bg-transparent px-5 py-3.5 text-[16px] text-paper outline-none placeholder:text-paper/55 focus-visible:outline-none"
        />
        <button
          type="submit"
          disabled={busy}
          className="group inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-between gap-4 rounded-full bg-paper py-1.5 pr-1.5 pl-6 text-[15.5px] font-semibold text-ink transition-[background-color,transform] duration-500 ease-out-quint hover:bg-white focus-visible:outline-brass active:scale-[0.98] disabled:cursor-wait disabled:opacity-80"
        >
          {cta}
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper transition-transform duration-500 ease-out-quint group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <IconArrowUpRight className="h-[18px] w-[18px]" />
          </span>
        </button>
      </div>
      {invalid && (
        <p id={errId} role="alert" className="mt-3 flex items-center justify-center gap-2 text-[14px] font-medium text-[#ffc9b8]">
          <span aria-hidden className="inline-flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#ffc9b8] text-[11px] font-bold text-wine">!</span>
          {error}
        </p>
      )}
      <p id={noteId} className="mt-3.5 text-[13.5px] leading-relaxed text-paper/75">
        {note}
      </p>
    </form>
  );
}
