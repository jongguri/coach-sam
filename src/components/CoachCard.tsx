import Image from "next/image";
import type { Coach } from "@/lib/coaches";
import { to } from "@/lib/i18n-onboard";
import type { Locale } from "@/lib/types";

/** 배정된 코치 소개: 실제 코치의 사진·이름·경력과, 콜은 AI 분신이 한다는 안내. */
export function CoachCard({ coach, locale }: { coach: Coach; locale: Locale }) {
  const d = to(locale).coach;
  const name = coach.name[locale];
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
      <Image
        src={coach.photo}
        alt={name}
        width={176}
        height={176}
        priority
        className="h-36 w-36 shrink-0 rounded-full object-cover sm:h-44 sm:w-44"
      />
      <div className="min-w-0 space-y-4">
        <div>
          <p className="font-display text-2xl font-bold">
            {name}
            <span className="ml-2 inline-block rounded-full border border-brass px-2 py-0.5 align-middle text-xs font-semibold text-brand">
              {d.twin}
            </span>
          </p>
          <p className="mt-1 text-sub">{coach.styleLine[locale]}</p>
        </div>
        {coach.career[locale].length > 0 && (
          <div>
            <p className="text-xs tracking-[0.16em] text-brand uppercase">{d.career}</p>
            <ul className="mt-2 space-y-1 text-sm">
              {coach.career[locale].map((c, i) => (
                <li key={i} className="flex gap-2">
                  <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-brass" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-xs text-mute">{d.twinNote(name)}</p>
      </div>
    </div>
  );
}
