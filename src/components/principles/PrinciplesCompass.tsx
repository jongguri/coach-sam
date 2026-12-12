/**
 * 원칙 나침반: 가운데 "대표의 목표"를 여덟 원칙이 둘러싸는 그림.
 * 바깥 고리는 천천히 돌고, 바큇살은 처음 한 번 그려져요(움직임 줄이기 설정이면 멈춰요).
 */
export function PrinciplesCompass({
  items,
  center,
  className = "",
}: {
  items: { id: string; n: string; title: string }[];
  center: string;
  className?: string;
}) {
  const c = 200;
  const r = 138;
  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label={`${center}: ${items.map((x) => x.title).join(", ")}`}>
      <defs>
        <radialGradient id="pc-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c9a26a" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#c9a26a" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#c9a26a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={c} cy={c} r="190" fill="url(#pc-glow)" />
      {/* 바깥 눈금 고리 */}
      <g className="pc-spin" style={{ transformOrigin: "200px 200px" }}>
        <circle cx={c} cy={c} r="182" fill="none" stroke="#c9a26a" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="1 7" />
        {Array.from({ length: 72 }, (_, i) => {
          const a = (i * 5 * Math.PI) / 180;
          const long = i % 9 === 0;
          return (
            <line
              key={i}
              x1={c + Math.cos(a) * (long ? 166 : 172)}
              y1={c + Math.sin(a) * (long ? 166 : 172)}
              x2={c + Math.cos(a) * 176}
              y2={c + Math.sin(a) * 176}
              stroke="#c9a26a"
              strokeOpacity={long ? 0.6 : 0.22}
            />
          );
        })}
      </g>
      <circle cx={c} cy={c} r={r} fill="none" stroke="#f6f3ec" strokeOpacity="0.14" />
      <circle cx={c} cy={c} r="86" fill="none" stroke="#f6f3ec" strokeOpacity="0.1" />
      {/* 바큇살 */}
      {items.map((_, i) => {
        const a = ((-90 + i * 45) * Math.PI) / 180;
        return (
          <line
            key={i}
            pathLength={1}
            className="pc-draw"
            style={{ animationDelay: `${300 + i * 90}ms` }}
            x1={c + Math.cos(a) * 62}
            y1={c + Math.sin(a) * 62}
            x2={c + Math.cos(a) * (r - 22)}
            y2={c + Math.sin(a) * (r - 22)}
            stroke="#c9a26a"
            strokeOpacity="0.55"
          />
        );
      })}
      {/* 가운데: 대표의 목표 */}
      <circle cx={c} cy={c} r="56" fill="#17120e" stroke="#c9a26a" strokeOpacity="0.7" />
      <circle cx={c} cy={c} r="4" fill="#c9a26a" className="pc-pulse" style={{ transformOrigin: "200px 200px" }} />
      <text x={c} y={c + 24} textAnchor="middle" fill="#f6f3ec" fontSize="13" fontWeight="600" style={{ fontFamily: "var(--font-sans)" }}>
        {center}
      </text>
      {/* 원칙 마디 */}
      {items.map((x, i) => {
        const a = ((-90 + i * 45) * Math.PI) / 180;
        const nx = c + Math.cos(a) * r;
        const ny = c + Math.sin(a) * r;
        return (
          <a key={x.id} href={`#${x.id}`} className="pc-node">
            <title>{x.title}</title>
            <circle cx={nx} cy={ny} r="22" fill="#3b0e17" stroke="#c9a26a" strokeOpacity="0.75" />
            <text x={nx} y={ny + 5} textAnchor="middle" fill="#c9a26a" fontSize="14" fontWeight="500" style={{ fontFamily: "var(--font-serif)" }}>
              {x.n}
            </text>
          </a>
        );
      })}
    </svg>
  );
}
