import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./env";

/**
 * 서버 전용 관리자 클라이언트 (RLS 우회).
 * 텔레그램 웹훅·크론처럼 로그인 세션이 없는 요청에서만 쓰고, 항상 user_id 로 범위를 좁혀서 사용합니다.
 */
let admin: SupabaseClient | null = null;

export function adminKey() {
  return (
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    // 철자가 다르게 등록된 경우도 받아들입니다.
    process.env.SUPERBASE_SECRET_KEY ??
    null
  );
}

export function getAdmin() {
  const key = adminKey();
  if (!key) throw new Error("SUPABASE_SECRET_KEY 환경변수가 없어요.");
  admin ??= createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return admin;
}
