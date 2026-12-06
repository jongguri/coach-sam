"use client";

import { useState, useTransition } from "react";
import { createTelegramLink, unlinkTelegram } from "@/app/actions";
import { t } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function TelegramConnect({
  linked,
  username,
  configured,
  compact = false,
  locale,
}: {
  linked: boolean;
  username: string | null;
  configured: boolean;
  compact?: boolean;
  locale: Locale;
}) {
  const d = t(locale).telegram;
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (linked) {
    return (
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-sub">
          {d.linked(username ?? "")}
        </p>
        {!compact && (
          <button type="button" disabled={pending} className="shrink-0 text-sm text-mute hover:text-sub" onClick={() => start(() => unlinkTelegram())}>
            {d.unlink}
          </button>
        )}
      </div>
    );
  }

  if (!configured) {
    return <p className="text-sm text-mute">{d.preparing}</p>;
  }

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        className="btn-primary w-full"
        onClick={() =>
          start(async () => {
            setError(null);
            const res = await createTelegramLink(locale);
            if ("url" in res) window.location.href = res.url;
            else setError(res.error);
          })
        }
      >
        {pending ? d.connecting : d.connect}
      </button>
      <p className="mt-2 text-xs text-mute">{d.connectHint}</p>
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
}
