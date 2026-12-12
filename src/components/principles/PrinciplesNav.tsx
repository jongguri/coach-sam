"use client";

import { useEffect, useState } from "react";

type Item = { id: string; n: string; title: string };

/** 지금 읽는 원칙을 따라가는 목차. 넓은 화면은 왼쪽 고정 목록, 폰은 머리글 아래 가로 칩. */
export function PrinciplesNav({ items, label, variant }: { items: Item[]; label: string; variant: "rail" | "chips" }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((x) => document.getElementById(x.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  // 칩 줄에서 지금 원칙이 보이도록 가로로 따라가요.
  useEffect(() => {
    if (variant !== "chips") return;
    const chip = document.getElementById(`chip-${active}`);
    chip?.parentElement?.scrollTo({ left: chip.offsetLeft - 20, behavior: "smooth" });
  }, [active, variant]);

  if (variant === "chips") {
    return (
      <nav aria-label={label} className="sticky top-14 z-20 border-b border-line bg-paper/90 backdrop-blur lg:hidden">
        <div className="flex gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((x) => (
            <a
              key={x.id}
              id={`chip-${x.id}`}
              href={`#${x.id}`}
              aria-current={active === x.id ? "true" : undefined}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] whitespace-nowrap transition-colors duration-300 ${
                active === x.id ? "border-ink bg-ink text-paper" : "border-line text-sub"
              }`}
            >
              <span className="font-display mr-1.5 text-brass">{x.n}</span>
              {x.title}
            </a>
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav aria-label={label} className="sticky top-28">
      <p className="mb-5 text-[12px] font-medium tracking-[0.12em] text-mute uppercase">{label}</p>
      <ol className="border-l border-line">
        {items.map((x) => {
          const on = active === x.id;
          return (
            <li key={x.id}>
              <a
                href={`#${x.id}`}
                aria-current={on ? "true" : undefined}
                className={`-ml-px flex gap-3 border-l-2 py-2.5 pl-4 text-[14px] leading-snug transition-colors duration-300 ${
                  on ? "border-brand text-ink" : "border-transparent text-mute hover:text-ink"
                }`}
              >
                <span className={`font-display w-5 shrink-0 ${on ? "text-brand" : "text-brass"}`}>{x.n}</span>
                <span className={on ? "font-medium" : ""}>{x.title}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
