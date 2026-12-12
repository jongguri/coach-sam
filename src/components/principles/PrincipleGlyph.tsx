/**
 * 코칭 원칙마다 하나씩 붙는 선 그림(64px 격자). 색은 currentColor 를 따라요.
 * 1 나침반 · 2 갈림길 · 3 겹친 두 원 · 4 퍼지는 소리 · 5 눈 · 6 순환과 상승 · 7 방패 · 8 저울
 */
const base = {
  viewBox: "0 0 64 64",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const GLYPHS: Record<string, React.ReactNode> = {
  "goal-ladder": (
    <>
      <circle cx="32" cy="32" r="24" />
      <circle cx="32" cy="32" r="18" strokeOpacity="0.45" />
      <path d="M32 6v4M32 54v4M6 32h4M54 32h4" />
      <path d="M38.5 25.5 35 35l-9.5 3.5L29 29z" />
      <circle cx="32" cy="32" r="1.6" fill="currentColor" />
    </>
  ),
  "client-owns": (
    <>
      <path d="M32 58V36" />
      <path d="M32 36c0-9-12-11-14-22" />
      <path d="M32 36c0-9 12-11 14-22" />
      <path d="M13 17l5-4 4 5" />
      <path d="M42 18l4-5 5 4" />
      <circle cx="32" cy="36" r="2.4" fill="currentColor" />
    </>
  ),
  "session-agreement": (
    <>
      <circle cx="24" cy="32" r="15" />
      <circle cx="40" cy="32" r="15" />
      <path d="m27.5 32.5 3.2 3.2 6-7" />
    </>
  ),
  listen: (
    <>
      <circle cx="14" cy="32" r="2.4" fill="currentColor" />
      <path d="M22 24a11 11 0 0 1 0 16" />
      <path d="M29 18a19 19 0 0 1 0 28" />
      <path d="M36 12a27 27 0 0 1 0 40" strokeOpacity="0.6" />
      <path d="M43 7a34 34 0 0 1 0 50" strokeOpacity="0.3" />
    </>
  ),
  awareness: (
    <>
      <path d="M6 32s9.5-15 26-15 26 15 26 15-9.5 15-26 15S6 32 6 32z" />
      <circle cx="32" cy="32" r="8" />
      <circle cx="32" cy="32" r="2.4" fill="currentColor" />
      <path d="M32 5v5M14 9l3 4M50 9l-3 4" strokeOpacity="0.6" />
    </>
  ),
  accountability: (
    <>
      <path d="M47 23a17 17 0 1 0 2 14" />
      <path d="M49 14v10h-10" />
      <path d="M24 38l6-6 4 4 7-8" />
    </>
  ),
  trust: (
    <>
      <path d="M32 6 52 13v16c0 14-9 23-20 29C21 52 12 43 12 29V13z" />
      <path d="M32 14 44 18v11c0 9-5 15-12 19" strokeOpacity="0.45" />
    </>
  ),
  honesty: (
    <>
      <path d="M32 8v48M20 56h24" />
      <path d="M12 18h40" />
      <circle cx="32" cy="12" r="2.4" fill="currentColor" />
      <path d="M12 18 5 34h14zM52 18l-7 16h14z" />
      <path d="M5 34a7 4 0 0 0 14 0M45 34a7 4 0 0 0 14 0" />
    </>
  ),
};

export function PrincipleGlyph({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg {...base} className={className}>
      {GLYPHS[id] ?? GLYPHS["goal-ladder"]}
    </svg>
  );
}
