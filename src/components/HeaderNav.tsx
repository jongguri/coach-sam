"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

type Item = { href: string; label: string };

export function HeaderNav({ items, menuLabel, signOut }: { items: Item[]; menuLabel: string; signOut: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const isOn = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  // 페이지를 옮기면 메뉴를 닫아요.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* 넓은 화면: 한 줄 메뉴 */}
      <nav className="hidden items-center gap-5 text-sm whitespace-nowrap md:flex">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            aria-current={isOn(it.href) ? "page" : undefined}
            className={isOn(it.href) ? "font-medium text-ink" : "text-sub hover:text-ink"}
          >
            {it.label}
          </Link>
        ))}
        {signOut}
      </nav>

      {/* 폰: 메뉴 버튼 → 전체 화면 메뉴 */}
      <button
        type="button"
        aria-label={menuLabel}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative z-50 -mr-2 flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-[7px] text-ink md:hidden"
      >
        <span className={`h-px w-6 bg-current transition-transform duration-500 ease-out-quint ${open ? "translate-y-[4px] rotate-45" : ""}`} />
        <span className={`h-px w-6 bg-current transition-transform duration-500 ease-out-quint ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
      </button>
      <div
        className={`fixed inset-x-0 top-14 bottom-0 z-40 flex h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto bg-paper px-6 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))] transition-opacity duration-300 md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <nav className="flex flex-col">
          {items.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              onClick={() => setOpen(false)}
              aria-current={isOn(it.href) ? "page" : undefined}
              className={`font-display flex items-center justify-between border-b border-line py-4 text-[1.6rem] font-semibold ${isOn(it.href) ? "text-wine" : "text-ink"}`}
            >
              {it.label}
              {isOn(it.href) && <span className="h-1.5 w-1.5 rounded-full bg-wine" aria-hidden />}
            </Link>
          ))}
        </nav>
        <div className="mt-auto pt-8 text-base">{signOut}</div>
      </div>
    </>
  );
}
