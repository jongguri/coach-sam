"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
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
import type { Locale } from "@/lib/types";

type Conn = { serverUrl: string; token: string };
type Phase = "idle" | "connecting" | "live" | "ended";

export function VoiceCall({ locale }: { locale: Locale }) {
  const d = t(locale).call;
  const [phase, setPhase] = useState<Phase>("idle");
  const [conn, setConn] = useState<Conn | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setError(null);
    setPhase("connecting");
    try {
      const res = await fetch("/api/voice/token", { method: "POST" });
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
        <CoachFace />
        <p className="text-sm text-sub">{d.micHint}</p>
        <button className="btn-primary" disabled={phase === "connecting"} onClick={start}>
          {phase === "connecting" ? d.connecting : d.start}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <p className="text-xs text-mute">{d.aiNotice}</p>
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
        setPhase("ended");
      }}
      onError={(e) => {
        console.error(e);
        setError(d.error);
      }}
      className="card space-y-4"
    >
      <InCall locale={locale} />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

function CoachFace({ speaking = false }: { speaking?: boolean }) {
  return (
    <div className="flex justify-center">
      <Image
        src="/coach-sam-avatar.jpg"
        alt="Coach Sam"
        width={160}
        height={160}
        priority
        className={`rounded-full transition-shadow ${speaking ? "shadow-[0_0_0_6px_rgba(49,130,246,0.35)]" : ""}`}
      />
    </div>
  );
}

function InCall({ locale }: { locale: Locale }) {
  const d = t(locale).call;
  const room = useRoomContext();
  const { state, audioTrack, videoTrack } = useVoiceAssistant();
  const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
  const transcriptions = useTranscriptions();
  const lines = transcriptions.slice(-6);

  return (
    <>
      {videoTrack ? (
        <VideoTrack trackRef={videoTrack} className="mx-auto aspect-square w-full max-w-sm rounded-2xl object-cover" />
      ) : (
        <CoachFace speaking={state === "speaking"} />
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
              <span className="mr-1 font-semibold">{mine ? d.you : d.coach}</span>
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
      <p className="text-center text-xs text-mute">{d.aiNotice}</p>
    </>
  );
}
