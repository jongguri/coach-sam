import type { User } from "@supabase/supabase-js";
import { getAdmin } from "@/lib/supabase/admin";

/**
 * 서비스 운영자인지 확인합니다.
 * ADMIN_EMAILS(쉼표로 구분) 환경변수가 있으면 그 이메일만, 없으면 가장 먼저 가입한 계정(서비스를 만든 사람)만 운영자로 봐요.
 */
export async function isOwner(user: User | null) {
  if (!user) return false;
  const emails = process.env.ADMIN_EMAILS?.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (emails?.length) return Boolean(user.email && emails.includes(user.email.toLowerCase()));
  const { data } = await getAdmin().from("profiles").select("id").order("created_at").limit(1).maybeSingle();
  return data?.id === user.id;
}
