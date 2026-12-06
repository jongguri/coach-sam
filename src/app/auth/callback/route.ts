import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 이메일 확인 링크를 누르면 이곳으로 돌아와 로그인 세션을 만듭니다.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/`);
  }
  return NextResponse.redirect(`${origin}/login?error=auth`);
}
