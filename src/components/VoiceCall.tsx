"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  BarVisualizer,
  LiveKitRoom,
  RoomAudioRenderer,
  StartAudio,
  VideoTrack,
  useLocalParticipant,
  useRoomContext,
  useTranscriptions,
  useVoiceAssistant,
} from "@livekit/components-react";
import { t } from "@/lib/i18n";
import { to } from "@/lib/i18n-onboard";
import { TrialPaywall } from "@/components/TrialPaywall";
import type { Locale } from "@/lib/types";

/** 코치(음성 에이전트)가 방에 들어오기를 기다리는 최대 시간. 보통 몇 초 안에 들어와요. */
const AGENT_JOIN_TIMEOUT_MS = 30_000;
/** 무료 체험이 끝나고 결제 안내가 뜬 뒤, 통화를 열어둔 채 기다리는 최대 시간. */
const PAYWALL_IDLE_MS = 180_000;

type Conn = { serverUrl: string; token: string };
type Phase = "idle" | "connecting" | "live" | "ended";
type CoachView = { name: string; photo: string } | null;
type PayPalConf = { clientId: string; sdkUrl: string } | null;

export function VoiceCall({
  locale,
  coach = null,
  trialSeconds = null,
  paypal = null,
}: {
  locale: Locale;
  /** 배정된 실제 코치(AI 분신). 없으면 기본 FounderCoach */
  coach?: CoachView;
  /** 구독 전 무료 체험 길이(초). null 이면 제한 없음 */
  trialSeconds?: number | null;
  paypal?: PayPalConf;
}) {
  const d = t(locale).call;
  const o = to(locale).trial;
  const [trialUsed, setTrialUsed] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [conn, setConn] = useState<Conn | null>(null);
  const [error, setError] = useState<string | null>(null);
  // 코치(음성 에이전트)가 끝내 들어오지 않아 끊은 경우: "통화 끝" 화면 대신 처음 화면에 안내를 보여줘요.
  const noAgentRef = useRef(false);

  async function start() {
    setError(null);
    noAgentRef.current = false;
    setPhase("connecting");
    try {
      const res = await fetch("/api/voice/token", { method: "POST" });
      if (res.status === 402) {
        setTrialUsed(true);
        setPhase("idle");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const j = (await res.json()) as { server_url: string; token: string };
      setConn({ serverUrl: j.server_url, token: j.token });
      setPhase("live");
    } catch (e) {
      console.error(e);
      setError(d.error);
      setPhase("idle");
    }
  }

  if (phase === "ended") {
    return (
      <section className="card space-y-4 text-center">
        <p className="text-sub">{d.ended}</p>
        <div className="flex justify-center gap-2">
          <button className="btn-primary" onClick={() => setPhase("idle")}>{d.again}</button>
          <Link href="/" className="btn-ghost">{d.home}</Link>
        </div>
      </section>
    );
  }

  if (phase !== "live" || !conn) {
    return (
      <section className="card space-y-4 text-center">
        <CoachFace coach={coach} />
        {trialSeconds && !trialUsed && (
          <p className="mx-auto w-fit rounded-full border border-brass px-3 py-1 text-xs font-semibold text-brand">{o.badge}</p>
        )}
        {trialUsed ? (
          <div className="space-y-3">
            <p className="text-sub">{o.used}</p>
            <Link href="/billing" className="btn-primary inline-block">{o.billingLink}</Link>
          </div>
        ) : (
          <>
            <p className="text-sm text-sub">{d.micHint}</p>
            <button className="btn-primary" disabled={phase === "connecting"} onClick={start}>
              {phase === "connecting" ? d.connecting : d.start}
            </button>
          </>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <AiNotice locale={locale} coach={coach} />
      </section>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={conn.serverUrl}
      token={conn.token}
      connect
      audio
      video={false}
      onDisconnected={() => {
        setConn(null);
        if (noAgentRef.current) {
          setError(d.noAgent);
          setPhase("idle");
        } else {
          setPhase("ended");
        }
      }}
      onError={(e) => {
        console.error(e);
        // 코치가 안 들어와서 우리가 끊은 경우엔 "코치가 들어오지 못했어요" 안내를 그대로 둬요.
        if (!noAgentRef.current) setError(d.error);
      }}
      className="card relative space-y-4 overflow-hidden"
    >
      <InCall
        locale={locale}
        coach={coach}
        trialSeconds={trialSeconds}
        paypal={paypal}
        onNoAgent={() => {
          noAgentRef.current = true;
        }}
      />
    </LiveKitRoom>
  );
}

function CoachFace({ speaking = false, coach = null }: { speaking?: boolean; coach?: CoachView }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <Image
        src={coach?.photo ?? "/coaches/sam.jpg"}
        alt={coach?.name ?? "FounderCoach"}
        width={768}
        height={768}
        priority
        className={`aspect-square w-full max-w-sm rounded-2xl object-cover transition-shadow ${speaking ? "shadow-[0_0_0_6px_rgba(201,162,106,0.45)]" : ""}`}
      />
      {coach && <p className="font-display text-lg font-bold">{coach.name}</p>}
    </div>
  );
}

function AiNotice({ locale, coach }: { locale: Locale; coach: CoachView }) {
  const d = t(locale).call;
  return <p className="text-center text-xs text-mute">{coach ? `${to(locale).coach.twinNote(coach.name)} ${d.privacy}` : d.aiNotice}</p>;
}

function InCall({
  locale,
  coach,
  trialSeconds,
  paypal,
  onNoAgent,
}: {
  locale: Locale;
  coach: CoachView;
  trialSeconds: number | null;
  paypal: PayPalConf;
  onNoAgent: () => void;
}) {
  const d = t(locale).call;
  const o = to(locale).trial;
  const room = useRoomContext();
  const { state, audioTrack, videoTrack, agent } = useVoiceAssistant();
  const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
  const transcriptions = useTranscriptions();
  const lines = transcriptions.slice(-6);
  // 무료 체험: 코치가 들어온 순간부터 초를 세고, 끝나면 마이크와 코치 소리를 멈추고 결제를 안내해요.
  const [limit, setLimit] = useState(trialSeconds);
  const [elapsed, setElapsed] = useState(0);
  const joined = Boolean(agent);
  const paused = limit !== null && elapsed >= limit;

  // 코치가 정해진 시간 안에 들어오지 않으면 무한 대기 대신 통화를 끊고 다시 시도하도록 안내해요.
  const onNoAgentRef = useRef(onNoAgent);
  useEffect(() => {
    onNoAgentRef.current = onNoAgent;
  }, [onNoAgent]);
  useEffect(() => {
    if (joined) return;
    const id = setTimeout(() => {
      onNoAgentRef.current();
      room.disconnect();
    }, AGENT_JOIN_TIMEOUT_MS);
    return () => clearTimeout(id);
  }, [joined, room]);

  useEffect(() => {
    if (!joined || limit === null || paused) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [joined, limit, paused]);

  useEffect(() => {
    if (paused) localParticipant.setMicrophoneEnabled(false).catch(() => {});
  }, [paused, localParticipant]);

  // 체험이 끝난 뒤 결제 안내에서 한동안 아무것도 안 하면 통화를 끝내요(코치가 방에 계속 남아 있지 않게).
  useEffect(() => {
    if (!paused) return;
    const id = setTimeout(() => room.disconnect(), PAYWALL_IDLE_MS);
    return () => clearTimeout(id);
  }, [paused, room]);

  function resume() {
    setLimit(null);
    localParticipant.setMicrophoneEnabled(true).catch(() => {});
  }

  const name = coach?.name ?? "FounderCoach";

  return (
    <>
      <RoomAudioRenderer muted={paused} />
      {limit !== null && joined && !paused && (
        <p className="mx-auto w-fit rounded-full border border-brass px-3 py-1 text-xs font-semibold text-brand tabular-nums" aria-live="off">
          {o.left(Math.max(0, limit - elapsed))}
        </p>
      )}
      {/* 배정된 코치가 있으면 그 코치의 사진을 보여줘요(기본 아바타 영상은 다른 얼굴이라 쓰지 않아요). */}
      {videoTrack ? (
        <VideoTrack trackRef={videoTrack} className="mx-auto aspect-square w-full max-w-sm rounded-2xl object-cover" />
      ) : (
        <CoachFace speaking={state === "speaking" && !paused} coach={coach} />
      )}
      <div className="flex flex-col items-center gap-2">
        <BarVisualizer state={state} trackRef={audioTrack} barCount={5} className="h-10 w-32" />
        <p className="text-sm font-semibold text-sub">{d.state[state] ?? d.state.idle}</p>
      </div>

      <div className="min-h-24 space-y-1 rounded-xl bg-soft p-3 text-sm">
        {lines.map((l) => {
          const mine = l.participantInfo.identity === localParticipant.identity;
          return (
            <p key={l.streamInfo.id} className={mine ? "text-ink" : "text-brand-dark"}>
              <span className="mr-1 font-semibold">{mine ? d.you : name}</span>
              {l.text}
            </p>
          );
        })}
      </div>

      <div className="flex justify-center gap-2">
        <button className="btn-ghost" onClick={() => localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)}>
          {isMicrophoneEnabled ? d.mute : d.unmute}
        </button>
        <button className="btn-primary bg-red-500 hover:bg-red-600" onClick={() => room.disconnect()}>
          {d.end}
        </button>
      </div>
      <StartAudio label={d.enableAudio} className="btn-ghost mx-auto block" />
      <AiNotice locale={locale} coach={coach} />

      {paused && (
        <TrialPaywall locale={locale} coach={coach} paypal={paypal} onApproved={resume} onEnd={() => room.disconnect()} />
      )}
    </>
  );
}
