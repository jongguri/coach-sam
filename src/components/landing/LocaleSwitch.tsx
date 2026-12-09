"use client";

import { useRouter } from "next/navigation";
import { DICT, LOCALE_COOKIE, LOCALES } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function LocaleSwitch({ locale }: { locale: Locale }) {
  const router = useRouter();
  return (
    <div className="flex gap-0.5 rounded-full bg-soft p-0.5 text-xs">
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => {
            document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
            router.refresh();
          }}
          className={`rounded-full px-2.5 py-1 ${l === locale ? "bg-white font-semibold text-ink shadow-sm" : "text-mute"}`}
        >
          {l === "ko" ? "KO" : "EN"}
          <span className="sr-only">{DICT[l].langName}</span>
        </button>
      ))}
    </div>
  );
}
