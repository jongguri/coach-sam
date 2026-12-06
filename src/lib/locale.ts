import { cookies, headers } from "next/headers";
import { isLocale, LOCALE_COOKIE, pickLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/** 화면 언어: 로그인한 사람은 프로필 설정, 아니면 쿠키, 그것도 없으면 브라우저 언어. */
export async function requestLocale(profileLocale?: string | null): Promise<Locale> {
  if (isLocale(profileLocale)) return profileLocale;
  const c = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(c)) return c;
  return pickLocale((await headers()).get("accept-language"));
}
