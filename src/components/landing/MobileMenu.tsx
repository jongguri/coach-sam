"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Item = { href: string; label: string };

/** 모바일 전체 화면 메뉴: 크림 바탕에 큰 세리프 링크. */
export function MobileMenu({ items, login, start }: { items: Item[]; login: string; start: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`relative z-50 flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-[7px] md:hidden ${open ? "text-ink" : ""}`}
      >
        <span className={`h-px w-6 bg-current transition-transform duration-500 ease-out-quint ${open ? "translate-y-[4px] rotate-45" : ""}`} />
        <span className={`h-px w-6 bg-current transition-transform duration-500 ease-out-quint ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
      </button>
      <div
        className={`fixed inset-0 z-40 flex flex-col bg-paper px-6 pt-24 pb-10 text-ink transition-opacity duration-500 md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <nav className="flex flex-col">
          {items.map((it, i) => (
            <a
              key={it.href}
              href={it.href}
              onClick={() => setOpen(false)}
              className="font-display border-b border-line py-5 text-[2rem] font-semibold transition-[opacity,transform] duration-700 ease-out-quint"
              style={{ transitionDelay: open ? `${80 + i * 60}ms` : "0ms", opacity: open ? 1 : 0, transform: open ? "none" : "translateY(16px)" }}
            >
              {it.label}
            </a>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          <Link href="/login" className="btn-primary py-4 text-[17px]">{start}</Link>
          <Link href="/login" className="py-3 text-center text-sub">{login}</Link>
        </div>
      </div>
    </>
  );
}
