"use client";

import { useState, useTransition } from "react";
import { createTelegramLink, unlinkTelegram } from "@/app/actions";

export function TelegramConnect({
  linked,
  username,
  configured,
  compact = false,
}: {
  linked: boolean;
  username: string | null;
  configured: boolean;
  compact?: boolean;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (linked) {
    return (
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-sub">
          ✅ 텔레그램{username ? ` @${username}` : ""}에 연결돼 있어요. 텔레그램에서 메시지를 보내면 바로 코칭이 시작돼요.
        </p>
        {!compact && (
          <button type="button" disabled={pending} className="shrink-0 text-sm text-mute hover:text-sub" onClick={() => start(() => unlinkTelegram())}>
            연결 해제
          </button>
        )}
      </div>
    );
  }

  if (!configured) {
    return <p className="text-sm text-mute">텔레그램 코칭을 준비하고 있어요. 곧 연결할 수 있어요.</p>;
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
            const res = await createTelegramLink();
            if ("url" in res) window.location.href = res.url;
            else setError(res.error);
          })
        }
      >
        {pending ? "연결 준비 중..." : "✈️ 텔레그램으로 코칭받기"}
      </button>
      <p className="mt-2 text-xs text-mute">텔레그램이 열리면 시작(Start)을 눌러 주세요. 그 뒤로는 메신저에서 바로 코칭해요.</p>
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
}
