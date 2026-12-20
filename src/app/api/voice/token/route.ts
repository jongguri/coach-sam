import { AccessToken, RoomAgentDispatch, RoomConfiguration } from "livekit-server-sdk";
import { getUser } from "@/lib/supabase/server";
import { getAdmin } from "@/lib/supabase/admin";
import { livekitConfig, VOICE_AGENT_NAME, voiceConfigured } from "@/lib/voice/config";
import { createVideoSession, wrapLeftoverVideoSessions } from "@/lib/voice/session";
import { grantsPaidAccess, latestSubscription } from "@/lib/billing/subscription";
import { TRIAL_CALLS } from "@/lib/billing/plans";
import { coachVoice, findCoach } from "@/lib/coaches";
import type { Profile } from "@/lib/types";

export const maxDuration = 300;

/** 로그인한 대표가 음성 통화를 시작합니다: 새 세션을 만들고 LiveKit 방 입장 토큰을 돌려줘요. */
export async function POST() {
  const lk = livekitConfig();
  if (!voiceConfigured() || !lk) return Response.json({ error: "not_configured" }, { status: 503 });
  const { user } = await getUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });

  const db = getAdmin();
  const { data: profile } = await db.from("profiles").select("id, coach_style, display_name, locale, coach_id").eq("id", user.id).single();
  if (!profile) return Response.json({ error: "no_profile" }, { status: 400 });
  // 고른 코치 본인의 목소리가 이 언어로 아직 없으면 통화를 열지 않아요(다른 코치 목소리로 말하지 않게).
  const locale = (profile as Profile).locale === "en" ? "en" : "ko";
  if (!coachVoice(findCoach((profile as Profile).coach_id), locale)) return Response.json({ error: "no_voice" }, { status: 409 });

  // 유료 권한(실결제 ACTIVE 구독)이 없으면 무료 체험 콜(2분씩)만 몇 번 열어줘요. 샌드박스(테스트) 구독은 유료 권한이 아니에요. 화면이 2분 뒤 통화를 멈추고 결제를 안내해요.
  const sub = await latestSubscription(db, user.id);
  if (!grantsPaidAccess(sub)) {
    // 코치가 실제로 말한 통화만 체험 횟수로 세요(연결 실패로 코치가 못 들어온 통화는 빼요).
    const { data: spoken } = await db
      .from("messages")
      .select("session_id, coaching_sessions!inner(channel)")
      .eq("user_id", user.id)
      .eq("role", "assistant")
      .eq("coaching_sessions.channel", "video");
    const used = new Set((spoken ?? []).map((m) => (m as { session_id: string }).session_id)).size;
    if (used >= TRIAL_CALLS) return Response.json({ error: "trial_used" }, { status: 402 });
  }

  // 이전 통화가 정리되지 않고 남아 있으면 먼저 정리해요(장기 기억이 최신이어야 새 통화의 코치가 기억해요).
  await wrapLeftoverVideoSessions(db, user.id);
  const session = await createVideoSession(db, profile as Profile);

  const room = `coach-${session.id}`;
  const at = new AccessToken(lk.apiKey, lk.apiSecret, {
    identity: user.id,
    name: (profile as Profile).display_name ?? undefined,
    ttl: "2h",
  });
  at.addGrant({ room, roomJoin: true, canPublish: true, canSubscribe: true, canPublishData: true });
  // 방이 열리면 FounderCoach 음성 에이전트를 이 세션 정보와 함께 바로 부릅니다.
  at.roomConfig = new RoomConfiguration({
    agents: [new RoomAgentDispatch({ agentName: VOICE_AGENT_NAME, metadata: JSON.stringify({ session_id: session.id }) })],
  });
  const token = await at.toJwt();

  return Response.json({ server_url: lk.url, token, session_id: session.id });
}
