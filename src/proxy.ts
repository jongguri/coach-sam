import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";
import { LOCALE_COOKIE } from "@/lib/i18n";

const PUBLIC_PATHS = ["/login", "/auth", "/principles"];

/**
 * 언어 고정 링크: /en, /ko 또는 어느 주소든 ?lang=en|ko 로 들어오면 그 언어를 쿠키에 기억하고
 * 깨끗한 주소로 보내요. 유튜브 영어·한국어 채널 설명란에 이 링크를 쓰면, 브라우저 언어와 상관없이
 * 그 언어로 소개 페이지를 보고, 가입하면 프로필 언어로도 저장돼요(LoginForm → setLocalePreference).
 */
function localeRedirect(request: NextRequest) {
  const url = request.nextUrl;
  const alias = url.pathname === "/en" || url.pathname === "/ko" ? url.pathname.slice(1) : null;
  const param = url.searchParams.get("lang");
  const lang = alias ?? (param === "en" || param === "ko" ? param : null);
  if (!lang) return null;
  const to = url.clone();
  if (alias) to.pathname = "/";
  to.searchParams.delete("lang");
  const res = NextResponse.redirect(to);
  res.cookies.set(LOCALE_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}

export async function proxy(request: NextRequest) {
  const switched = localeRedirect(request);
  if (switched) return switched;
  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([key, value]) =>
          response.headers.set(key, value),
        );
      },
    },
  });

  // 세션 토큰 갱신 (반드시 createServerClient 직후 호출)
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims);
  const path = request.nextUrl.pathname;
  // "/" 는 로그인 전에는 소개 페이지, 로그인 후에는 대시보드예요.
  const isPublic = path === "/" || PUBLIC_PATHS.some((p) => path.startsWith(p));

  if (!isLoggedIn && !isPublic && !path.startsWith("/api")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  if (isLoggedIn && path === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2?|txt)$).*)"],
};
