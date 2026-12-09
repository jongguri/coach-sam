"use client";

import { useRouter } from "next/navigation";
import { DICT, LOCALE_COOKIE, LOCALES } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function LocaleSwitch({ locale, dark = false }: { locale: Locale; dark?: boolean }) {
  const router = useRouter();
  return (
    <div className={`flex gap-0.5 rounded-lg p-0.5 text-xs ${dark ? "bg-white/10" : "bg-soft"}`}>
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
            className={`cursor-pointer rounded-md px-2.5 py-1 font-medium ${
              on ? (dark ? "bg-white text-ink" : "bg-white text-ink shadow-sm") : dark ? "text-white/60 hover:text-white" : "text-mute hover:text-ink"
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
