import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@fontsource/poiret-one";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://coach-sam.vercel.app"),
  title: "Coach Sam | 전설적인 창업가들의 지혜로, 24시간 비즈니스 코칭",
  description:
    "같은 벽을 먼저 넘은 창업가들이 남긴 원칙과 플레이북을 바탕으로, 대표님의 숫자와 목표에 맞춰 텔레그램에서 언제든 코칭하는 AI 비즈니스 코치.",
  openGraph: {
    title: "Coach Sam | 전설적인 창업가들의 지혜로, 24시간 비즈니스 코칭",
    description: "대표님의 다음 성장은 더 좋은 질문에서 시작돼요. 텔레그램에서 매주 받는 목표 중심 비즈니스 코칭.",
    siteName: "Coach Sam",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
