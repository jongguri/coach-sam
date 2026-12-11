import Image from "next/image";
import type { Legend } from "@/lib/legends";
import type { Locale } from "@/lib/types";

/** 창업가 사진과 이름이 천천히 옆으로 흘러가는 띠. 목록이 비면 아무것도 그리지 않아요. */
export function LegendsMarquee({ legends, locale, caption, note, className = "" }: { legends: Legend[]; locale: Locale; caption: string; note: string; className?: string }) {
  if (legends.length === 0) return null;
  const row = [...legends, ...legends];
  return (
    <div className={`w-full ${className}`}>
      <p className="mb-4 text-center text-[12px] tracking-[0.08em] text-paper/55">{caption}</p>
      <div className="lg-mask overflow-hidden">
        <ul className="lg-track flex w-max gap-3" style={{ animationDuration: `${Math.max(30, legends.length * 6)}s` }}>
          {row.map((p, i) => (
            <li
              key={`${p.photo}-${i}`}
              aria-hidden={i >= legends.length}
              className="flex w-[320px] shrink-0 items-center gap-3 rounded-[22px] border border-paper/15 bg-ink/45 py-2.5 pr-4 pl-2.5 backdrop-blur-sm"
            >
              <Image src={p.photo} alt={p.name[locale]} width={52} height={52} className="h-[52px] w-[52px] shrink-0 rounded-full object-cover grayscale-[35%]" />
              <span className="min-w-0 text-left leading-snug">
                <span className="block text-[14px] font-medium text-paper">{p.name[locale]}</span>
                <span className="block text-[12px] text-paper/70">{p.feat[locale]}</span>
                <span className="mt-0.5 block text-[11.5px] font-medium text-brass tabular-nums">{p.stat[locale]}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-center text-[10.5px] text-paper/40">{note}</p>
    </div>
  );
}
