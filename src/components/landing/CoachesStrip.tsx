import Image from "next/image";
import { COACHES } from "@/lib/coaches";
import type { Locale } from "@/lib/types";

/**
 * 랜딩 첫 화면: FounderCoach 의 두 코치(Sam, Jun) 실제 사진과 이름.
 * 유튜브에서 본 얼굴을 알아보게 하되, 대화하는 상대가 실제 코치가 아니라 AI 분신이라는 점을 읽히는 크기와 대비로 함께 밝혀요.
 */
export function CoachesStrip({
  locale,
  caption,
  note,
  twin,
  className = "",
}: {
  locale: Locale;
  caption: string;
  note: string;
  twin: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <p className="text-[13px] font-medium text-brass">{caption}</p>
      <ul className="mt-3 flex items-start justify-center gap-5 sm:gap-10">
        {COACHES.map((c) => (
          <li key={c.id} className="flex w-[9.5rem] flex-col items-center text-center sm:w-48">
            <span className="relative">
              <Image
                src={c.photo}
                alt={`${c.name[locale]} (${twin})`}
                width={176}
                height={176}
                className="h-20 w-20 rounded-full object-cover ring-1 ring-brass/60 sm:h-28 sm:w-28"
              />
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-brass px-2 py-0.5 text-[11px] leading-tight font-semibold whitespace-nowrap text-ink">
                {twin}
              </span>
            </span>
            <p className="font-display mt-3.5 text-[18px] font-bold">{c.name[locale]}</p>
            <p className="mt-0.5 text-[12.5px] leading-snug text-paper/75">{c.headline[locale]}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 max-w-[32rem] rounded-2xl border border-paper/20 bg-paper/[0.06] px-4 py-2.5 text-center text-[13.5px] leading-relaxed text-paper/90">
        {note}
      </p>
    </div>
  );
}
