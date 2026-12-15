import Image from "next/image";
import { COACHES } from "@/lib/coaches";
import type { Locale } from "@/lib/types";

/** 랜딩 첫 화면: FounderCoach 의 두 코치(Sam, Jun) 실제 사진과 이름. 대표는 이 중 한 명의 AI 분신에게 코칭받아요. */
export function CoachesStrip({ locale, caption, note, className = "" }: { locale: Locale; caption: string; note: string; className?: string }) {
  const twin = locale === "en" ? "AI twin" : "AI 분신";
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <p className="text-[13px] font-medium text-brass">{caption}</p>
      <ul className="mt-4 flex items-start justify-center gap-6 sm:gap-10">
        {COACHES.map((c) => (
          <li key={c.id} className="flex flex-col items-center">
            <Image
              src={c.photo}
              alt={c.name[locale]}
              width={176}
              height={176}
              className="h-24 w-24 rounded-full object-cover ring-1 ring-brass/60 sm:h-32 sm:w-32"
            />
            <p className="font-display mt-3 text-[18px] font-bold">{c.name[locale]}</p>
            <p className="text-[12px] text-paper/55">{twin}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 max-w-[30rem] text-center text-[11.5px] leading-relaxed text-paper/45">{note}</p>
    </div>
  );
}
