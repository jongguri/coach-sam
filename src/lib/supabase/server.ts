import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";

export async function createClient() {
  // 요청 시점에만 실행되도록 표시: Supabase 클라이언트가 내부에서 Date.now() 를 쓰기 때문에 프리렌더에서 제외합니다.
  await connection();
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Component 에서 호출된 경우: proxy 가 세션을 갱신하므로 무시해도 됩니다.
        }
      },
    },
  });
}

/** 로그인한 사용자를 반환. 없으면 null */
export async function getUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}
