import type { Metadata } from "next";
import "@fontsource-variable/noto-serif-kr";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://coach-sam.vercel.app"),
  title: "Coach Sam | 창업가를 위한 AI 비즈니스 코치",
  description:
    "매출·마진·성장 목표를 가진 대표를 위한 AI 비즈니스 코치. 텔레그램에서 매주 코칭하고, 목표와 실행을 끝까지 함께 추적해요.",
  openGraph: {
    title: "Coach Sam | 창업가를 위한 AI 비즈니스 코치",
    description: "대표님의 다음 성장은 더 좋은 질문에서 시작돼요. 텔레그램에서 매주 받는 목표 중심 비즈니스 코칭.",
    siteName: "Coach Sam",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@v1.0.3/packages/wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.min.css"
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
