"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { changeSessionStyle } from "@/app/actions";
import { COACH_STYLES, STYLE_KEYS } from "@/lib/coach/styles";
import type { CoachStyle } from "@/lib/types";
import { WrapReview, type WrapProposal } from "./WrapReview";

type Msg = { id: string; role: "user" | "assistant"; content: string };

export function Chat({
  sessionId,
  initialMessages,
  initialStyle,
}: {
  sessionId: string;
  initialMessages: Msg[];
  initialStyle: CoachStyle;
}) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [style, setStyle] = useState<CoachStyle>(initialStyle);
  const [wrapping, setWrapping] = useState(false);
  const [proposal, setProposal] = useState<WrapProposal | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);
  const kicked = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = useCallback(
    async (text?: string) => {
      setError(null);
      setStreaming(true);
      const assistantId = `a-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        ...(text ? [{ id: `u-${Date.now()}`, role: "user" as const, content: text }] : []),
        { id: assistantId, role: "assistant", content: "" },
      ]);
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, message: text }),
        });
        if (res.status === 204) {
          setMessages((prev) => prev.filter((m) => m.id !== assistantId));
          return;
        }
        if (!res.ok || !res.body) throw new Error(await res.text());
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + chunk } : m)),
          );
        }
      } catch (e) {
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        setError(e instanceof Error && e.message ? e.message : "메시지를 보내지 못했어요.");
      } finally {
        setStreaming(false);
      }
    },
    [sessionId],
  );

  // 새 세션이면 코치가 먼저 말을 겁니다.
  useEffect(() => {
    if (kicked.current || initialMessages.length > 0) return;
    kicked.current = true;
    void send();
  }, [initialMessages.length, send]);

  function onSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || streaming) return;
    setInput("");
    void send(text);
  }

  async function onWrap() {
    setWrapping(true);
    setError(null);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/wrap`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "세션 정리에 실패했어요.");
        setProposal({ summary: "", insights: [], action_items: [], reviewed_actions: [] });
      } else setProposal(data);
    } catch {
      setError("세션 정리에 실패했어요. 직접 입력해 주세요.");
      setProposal({ summary: "", insights: [], action_items: [], reviewed_actions: [] });
    } finally {
      setWrapping(false);
    }
  }

  const userTurns = messages.filter((m) => m.role === "user").length;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-2.5">
          <label className="flex items-center gap-2 text-sm text-sub">
            코치 스타일
            <select
              value={style}
              disabled={streaming}
              onChange={(e) => {
                const v = e.target.value as CoachStyle;
                setStyle(v);
                startTransition(() => changeSessionStyle(sessionId, v));
              }}
              className="rounded-xl border border-line bg-white px-2 py-1.5 text-ink"
            >
              {STYLE_KEYS.map((k) => (
                <option key={k} value={k}>
                  {COACH_STYLES[k].emoji} {COACH_STYLES[k].label}
                </option>
              ))}
            </select>
          </label>
          <button onClick={onWrap} disabled={streaming || wrapping || userTurns === 0} className="btn-ghost py-2 text-sm">
            {wrapping ? "정리하는 중..." : "세션 마무리"}
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-4 px-5 py-6">
          {messages.map((m) => (
            <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex gap-2"}>
              {m.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm">🧭</div>
              )}
              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-3xl px-4 py-3 leading-relaxed ${
                  m.role === "user" ? "rounded-br-lg bg-brand text-white" : "rounded-tl-lg bg-white shadow-sm"
                }`}
              >
                {m.content || <span className="animate-pulse text-mute">생각하는 중...</span>}
              </div>
            </div>
          ))}
          {error && <p className="text-center text-sm text-red-500">{error}</p>}
          <div ref={bottomRef} />
        </div>
      </div>

      <form onSubmit={onSubmit} className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-3xl items-end gap-2 px-5 py-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                onSubmit();
              }
            }}
            rows={1}
            placeholder="편하게 이야기해 주세요 (Shift+Enter 줄바꿈)"
            className="input max-h-40 min-h-12 flex-1 resize-none"
          />
          <button className="btn-primary h-12" disabled={streaming || !input.trim()}>
            보내기
          </button>
        </div>
      </form>

      {proposal && <WrapReview sessionId={sessionId} proposal={proposal} onClose={() => setProposal(null)} />}
    </div>
  );
}
