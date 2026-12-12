"use client";

import { COACH_STYLES, STYLE_KEYS } from "@/lib/coach/styles";
import type { CoachStyle, Locale } from "@/lib/types";
import { t } from "@/lib/i18n";

export function StylePicker({
  name = "coach_style",
  value,
  onChange,
  compact = false,
  locale,
}: {
  name?: string;
  value: CoachStyle;
  onChange?: (v: CoachStyle) => void;
  compact?: boolean;
  locale: Locale;
}) {
  const text = t(locale).styles;
  return (
    <div className={compact ? "grid grid-cols-2 gap-2 sm:grid-cols-4" : "grid gap-3 sm:grid-cols-2"}>
      {STYLE_KEYS.map((key) => {
        const s = { ...COACH_STYLES[key], ...text[key] };
        const selected = key === value;
        return (
          <label
            key={key}
            className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
              selected ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-mute"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={key}
              checked={selected}
              onChange={() => onChange?.(key)}
              className="sr-only"
            />
            <div className="text-2xl">{s.emoji}</div>
            <div className="mt-2 font-semibold">{s.label}</div>
            {!compact && (
              <>
                <div className="mt-1 text-sm font-medium text-brand">{s.tagline}</div>
                <p className="mt-2 text-sm leading-relaxed text-sub">{s.description}</p>
              </>
            )}
          </label>
        );
      })}
    </div>
  );
}
