"use client";

import { useEffect } from "react";

/**
 * 화면 아래에 붙은 버튼이 있을 때, 포커스·탭 이동·scrollIntoView 로 스크롤해도 항목이 그 버튼 밑에 숨지 않게
 * 문서(루트 스크롤)에 아래 여백(scroll-padding-bottom)을 둬요. 화면을 떠나면 원래대로 돌려요.
 */
export function useBottomScrollPadding(value: string) {
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.scrollPaddingBottom;
    root.style.scrollPaddingBottom = value;
    return () => {
      root.style.scrollPaddingBottom = before;
    };
  }, [value]);
}
