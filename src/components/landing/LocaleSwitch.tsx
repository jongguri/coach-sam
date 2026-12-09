"use client";

import { useRouter } from "next/navigation";
import { DICT, LOCALE_COOKIE, LOCALES } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function LocaleSwitch({ locale, dark = false }: { locale: Locale; dark?: boolean }) {
  const router = useRouter();
  return (
    <div className={`flex gap-0.5 rounded-full p-0.5 text-[11px] ${dark ? "border border-paper/20" : "border border-line"}`}>
      {LOCALES.map((l) => {
        const on = l === locale;
        return (
          <button
            key={l}
            type="button"
            aria-pressed={on}
            onClick={() => {
              document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
              router.refresh();
            }}
            className={`cursor-pointer rounded-full px-2.5 py-1 font-medium tracking-[0.06em] ${
              on ? (dark ? "bg-paper text-ink" : "bg-ink text-paper") : dark ? "text-paper/60 hover:text-paper" : "text-mute hover:text-ink"
            }`}
          >
            {l === "ko" ? "KO" : "EN"}
            <span className="sr-only">{DICT[l].langName}</span>
          </button>
        );
      })}
    </div>
  );
}
