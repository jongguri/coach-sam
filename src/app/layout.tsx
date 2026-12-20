import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@fontsource/poiret-one";
import "./globals.css";
import { HtmlLang } from "@/components/HtmlLang";

/**
 * 안드로이드 크롬에서 키보드가 열리면 화면(레이아웃)을 줄여서, 아래에 붙은 버튼이 키보드 위로 올라오고
 * 입력칸이 버튼에 가리지 않게 해요. (iOS 사파리는 이 값을 무시하고 원래대로 동작해요.)
 */
export const viewport: Viewport = { interactiveWidget: "resizes-content" };

export const metadata: Metadata = {
  metadataBase: new URL("https://coach-sam.vercel.app"),
  title: "FounderCoach | Sam·Jun 코치의 AI 분신과 24시간 비즈니스 코칭",
  description:
    "FounderCoach 유튜브에서 창업가를 코칭하는 Sam과 Jun. 두 코치의 AI 분신 중 한 명을 골라, 대표님의 숫자와 목표에 맞춰 텔레그램과 음성 콜에서 언제든 코칭받아요.",
  openGraph: {
    title: "FounderCoach | Sam·Jun 코치의 AI 분신과 24시간 비즈니스 코칭",
    description: "대표님의 다음 성장은 더 좋은 질문에서 시작돼요. 텔레그램에서 매주 받는 목표 중심 비즈니스 코칭.",
    siteName: "FounderCoach",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <HtmlLang />
        {children}
      </body>
    </html>
  );
}
