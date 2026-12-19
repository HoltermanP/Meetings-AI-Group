/**
 * Ingetogen illustratie: opname (golf rond een microfoon) → transcript → acties.
 * Lichte tinten via de huisstijl-variabelen, bedoeld voor een witte/lichte achtergrond.
 */
const BARS = [30, 22, 36, 18, 26, 14, 20, 10, 12, 6];

export default function HeroArt({ className }: { className?: string }) {
  const cx = 180;
  const cy = 120;
  const line = "var(--color-gray-200)";
  return (
    <svg viewBox="0 0 360 240" className={className} aria-hidden="true" fill="none">
      {/* Ringen */}
      {[100, 76, 52].map((r) => (
        <circle key={r} cx={cx} cy={cy} r={r} stroke={line} strokeWidth="1" />
      ))}

      {/* Geluidsgolf (gespiegeld) */}
      {[-1, 1].flatMap((side) =>
        BARS.map((h, i) => (
          <rect
            key={`${side}-${i}`}
            x={cx + side * (40 + i * 8) - 2}
            y={cy - h / 2}
            width="4"
            height={h}
            rx="2"
            fill="var(--color-indigo-400)"
            fillOpacity={0.55 - i * 0.045}
            className="hero-bar"
            style={{ animationDelay: `${((i + (side === 1 ? 3 : 0)) % 6) * 0.2}s` }}
          />
        )),
      )}

      {/* Microfoon */}
      <circle cx={cx} cy={cy} r="28" fill="var(--color-indigo-50)" />
      <circle cx={cx} cy={cy} r="20" fill="var(--color-indigo-600)" />
      <g transform={`translate(${cx - 8} ${cy - 11})`} stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4.5" y="0" width="7" height="12.5" rx="3.5" />
        <path d="M1 9a7 7 0 0 0 14 0" />
        <path d="M8 16v4.5" />
      </g>

      {/* Transcript-kaart */}
      <g className="hero-float">
        <rect x="240" y="22" width="104" height="62" rx="12" fill="#fff" stroke={line} />
        <circle cx="255" cy="38" r="5" fill="var(--color-indigo-200)" />
        <rect x="265" y="35" width="40" height="3.5" rx="1.75" fill="var(--color-gray-300)" />
        <rect x="252" y="51" width="80" height="3.5" rx="1.75" fill={line} />
        <rect x="252" y="60" width="64" height="3.5" rx="1.75" fill={line} />
        <rect x="252" y="69" width="72" height="3.5" rx="1.75" fill={line} />
      </g>

      {/* Acties-kaart */}
      <g className="hero-float hero-float-delay">
        <rect x="16" y="158" width="112" height="66" rx="12" fill="#fff" stroke={line} />
        {[0, 1, 2].map((r) => (
          <g key={r} transform={`translate(29 ${172 + r * 16})`}>
            <circle cx="4.5" cy="4.5" r="5" fill={r < 2 ? "var(--color-emerald-500)" : line} />
            {r < 2 && (
              <path d="M2.3 4.7l1.5 1.5 3-3.2" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <rect x="15" y="2.75" width={r === 1 ? 52 : 68} height="3.5" rx="1.75" fill={r < 2 ? "var(--color-gray-300)" : line} />
          </g>
        ))}
      </g>
    </svg>
  );
}
