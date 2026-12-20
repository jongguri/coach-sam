"use client";

import { useEffect } from "react";
import { LOCALE_COOKIE } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/**
 * <html lang> 를 화면 언어에 맞춰요. 루트 레이아웃은 정적으로 두고(쿠키를 읽지 않음),
 * 브라우저에서 언어 쿠키를 읽어 바꿔요. 화면 읽기 프로그램이 영어 화면을 영어로 읽게 돼요.
 */
export function HtmlLang({ locale }: { locale?: Locale }) {
  useEffect(() => {
    if (locale) {
      document.documentElement.lang = locale;
      return;
    }
    const v = document.cookie.split("; ").find((c) => c.startsWith(`${LOCALE_COOKIE}=`))?.split("=")[1];
    document.documentElement.lang = v === "en" ? "en" : v === "ko" ? "ko" : document.documentElement.lang;
  }, [locale]);
  return null;
}
