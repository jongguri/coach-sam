import type { SupabaseClient } from "@supabase/supabase-js";
import { loadCoachContext } from "@/lib/coach/context";
import { buildSystem, KICKOFF_VOICE } from "@/lib/coach/prompt";
import { coachVoice, findCoach } from "@/lib/coaches";
import { wrapSession } from "@/lib/coach/wrap";
import type { CoachingSession, Profile } from "@/lib/types";

export async function loadVideoSession(db: SupabaseClient, sessionId: string) {
  const { data } = await db
    .from("coaching_sessions")
    .select("*, user_id")
    .eq("id", sessionId)
    .eq("channel", "video")
    .maybeSingle();
  return data as (CoachingSession & { user_id: string }) | null;
}

/** 끝나지 않고 남은 음성 세션(브라우저를 닫았거나 에이전트가 멈춘 경우)을 정리합니다. */
export async function wrapLeftoverVideoSessions(db: SupabaseClient, userId: string) {
  const { data } = await db
    .from("coaching_sessions")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "active")
    .eq("channel", "video");
  for (const s of (data ?? []) as CoachingSession[]) {
    if (!(await claimForWrap(db, s.id))) continue;
    try {
      await wrapSession(db, userId, s);
    } catch (e) {
      console.error("leftover video session wrap failed", s.id, e);
    }
  }
}

/**
 * 세션 정리를 한 곳에서만 하도록 먼저 "끝남"으로 표시합니다(통화 종료와 다음 통화 시작이 겹쳐도 두 번 정리하지 않게).
 * 이미 다른 쪽이 표시했으면 false.
 */
export async function claimForWrap(db: SupabaseClient, sessionId: string) {
  const { data } = await db
    .from("coaching_sessions")
    .update({ status: "completed", ended_at: new Date().toISOString() })
    .eq("id", sessionId)
    .eq("status", "active")
    .select("id");
  return Boolean(data?.length);
}

export async function createVideoSession(db: SupabaseClient, profile: Pick<Profile, "id" | "coach_style">) {
  const { data, error } = await db
    .from("coaching_sessions")
    .insert({ user_id: profile.id, coach_style: profile.coach_style ?? "balanced", channel: "video" })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "세션을 만들지 못했어요.");
  return data as CoachingSession;
}

/**
 * 음성 에이전트가 통화를 시작할 때 받는 설정.
 * 시스템 프롬프트는 텔레그램과 같은 buildSystem(코칭 대원칙·목표 사다리·장기 기억)에서 만들어요.
 */
export async function voiceStartPayload(db: SupabaseClient, session: CoachingSession & { user_id: string }) {
  const ctx = await loadCoachContext(db, session.user_id, session);
  const coach = findCoach(ctx.profile.coach_id);
  const system = buildSystem(ctx, session.started_at, "voice")
    .map((b) => b.text)
    .join("\n\n");
  return {
    session_id: session.id,
    locale: ctx.locale,
    display_name: ctx.profile.display_name ?? null,
    system,
    kickoff: KICKOFF_VOICE,
    // 배정된 실제 코치의 AI 분신: 그 코치의 목소리를 쓰고, 다른 사람 얼굴(기본 아바타)은 띄우지 않아요.
    coach: coach ? { id: coach.id, name: coach.name[ctx.locale], voice_id: coachVoice(coach, ctx.locale), face_id: coach.simliFaceId ?? null } : null,
    // 움직이는 얼굴 영상은 코치 전용 face_id 가 있을 때만 띄워요. 없으면 화면은 코치 캐리커처(정지 이미지)와 목소리만.
    avatar: !!coach?.simliFaceId,
  };
}
