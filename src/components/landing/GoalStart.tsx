"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { PENDING_GOAL_COOKIE, PENDING_GOAL_MAX } from "@/lib/pending-goal";
import { IconArrowUpRight } from "./Icons";

/** 첫 화면의 목표 입력창. 적은 목표를 들고 바로 가입으로 넘어가요. */
export function GoalStart({ label, placeholder, cta, note }: { label: string; placeholder: string; cta: string; note: string }) {
  const router = useRouter();
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const [goal, setGoal] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = goal.trim().slice(0, PENDING_GOAL_MAX);
    if (!v) {
      ref.current?.focus();
      return;
    }
    document.cookie = `${PENDING_GOAL_COOKIE}=${encodeURIComponent(v)}; path=/; max-age=86400; samesite=lax`;
    router.push("/login");
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-[40rem]">
      <label htmlFor={id} className="block text-[15px] font-medium text-paper/85">
        {label}
      </label>
      <div className="mt-4 flex flex-col gap-2 rounded-[28px] bg-paper/[0.07] p-2 ring-1 ring-paper/15 backdrop-blur-sm transition-[box-shadow] focus-within:ring-brass/70 sm:flex-row sm:items-center sm:rounded-full">
        <input
          ref={ref}
          id={id}
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          maxLength={PENDING_GOAL_MAX}
          placeholder={placeholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-5 py-3.5 text-[16px] text-paper outline-none placeholder:text-paper/40"
        />
        <button
          type="submit"
          className="group inline-flex shrink-0 cursor-pointer items-center justify-between gap-4 rounded-full bg-paper py-1.5 pr-1.5 pl-6 text-[15.5px] font-semibold text-ink transition-[background-color,transform] duration-500 ease-out-quint hover:bg-white active:scale-[0.98]"
        >
          {cta}
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper transition-transform duration-500 ease-out-quint group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <IconArrowUpRight className="h-[18px] w-[18px]" />
          </span>
        </button>
      </div>
      <p className="mt-3.5 text-[13px] text-paper/50">{note}</p>
    </form>
  );
}
