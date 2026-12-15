/**
 * 떠오르는 해 모티프: 아래 중앙에서 퍼지는 동심원 호와 방사선.
 * "한 주씩 쌓여 올라가는 성장"을 상징하는 FounderCoach 고유 장식이에요.
 */
export function Sunrise({ className = "", animate = true }: { className?: string; animate?: boolean }) {
  const cx = 600;
  const cy = 860;
  const radii = [140, 220, 300, 390, 490, 600, 720, 850];
  const rays = Array.from({ length: 25 }, (_, i) => 180 + (i + 0.5) * (180 / 25));
  return (
    <svg
      viewBox="0 0 1200 860"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      style={{ maskImage: "linear-gradient(to top, black 35%, transparent 92%)", WebkitMaskImage: "linear-gradient(to top, black 35%, transparent 92%)" }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="sun-glow" cx="50%" cy="100%" r="60%">
          <stop offset="0%" stopColor="#c9a26a" stopOpacity="0.38" />
          <stop offset="45%" stopColor="#c9a26a" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#c9a26a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1200" height="860" fill="url(#sun-glow)" />
      <g stroke="#c9a26a" fill="none" strokeWidth="1">
        {rays.map((deg, i) => {
          const r = (deg * Math.PI) / 180;
          return (
            <line
              key={deg}
              x1={cx + Math.cos(r) * 150}
              y1={cy + Math.sin(r) * 150}
              x2={cx + Math.cos(r) * 1100}
              y2={cy + Math.sin(r) * 1100}
              strokeOpacity={i % 2 === 0 ? 0.16 : 0.08}
            />
          );
        })}
        {radii.map((rad, i) => (
          <path
            key={rad}
            d={`M ${cx - rad} ${cy} A ${rad} ${rad} 0 0 1 ${cx + rad} ${cy}`}
            pathLength={1}
            strokeOpacity={0.5 - i * 0.045}
            strokeDasharray={1}
            style={
              animate
                ? { animation: `sweep 2.4s cubic-bezier(0.22,1,0.36,1) ${0.15 * i}s both` }
                : undefined
            }
          />
        ))}
      </g>
      <circle cx={cx} cy={cy} r="96" fill="#c9a26a" fillOpacity="0.9" />
    </svg>
  );
}
