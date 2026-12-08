import type { SupabaseClient } from "@supabase/supabase-js";
import { applyWrap, EMPTY_WRAP, proposeWrap } from "./engine";
import { catchUpClientMemory } from "./memory";
import type { CoachingSession } from "@/lib/types";

/**
 * 세션을 정리합니다(이번 주 목표·액션·요약 저장 + 장기 기억 갱신).
 * 텔레그램 /end 와 음성 통화 종료가 똑같이 이 함수를 써서, 두 채널이 하나의 기억을 공유해요.
 */
export async function wrapSession(db: SupabaseClient, userId: string, session: CoachingSession) {
  let proposal = EMPTY_WRAP;
  try {
    proposal = (await proposeWrap(db, userId, session)) ?? EMPTY_WRAP;
  } catch (e) {
    console.error("wrap proposal failed", e);
  }
  await applyWrap(db, userId, session.id, proposal);
  // 코칭 요약·사업 정보·목표를 대표 개입 없이 최신으로 갱신
  // (이전에 반영이 실패한 세션이 있으면 그것부터 차례로 반영)
  const changes = (await catchUpClientMemory(db, userId))?.changes ?? [];
  return { ...proposal, changes };
}
