/** 영문 아르데코 워드마크. 로고 이미지 대신 써요. */
export function Wordmark({ className = "" }: { className?: string }) {
  return <span className={`font-deco whitespace-nowrap uppercase tracking-[0.32em] ${className}`}>FounderCoach</span>;
}
