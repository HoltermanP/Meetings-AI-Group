/**
 * Illustratie voor de dashboard-hero: opname (golf rond een microfoon) → transcript → notities.
 * Puur SVG; kleuren via currentColor/wit zodat het op elke huisstijl-achtergrond werkt.
 */
const BARS = [44, 30, 52, 26, 38, 18, 28, 12, 16, 8];

export default function HeroArt({ className }: { className?: string }) {
  const cx = 180;
  const cy = 132;
  return (
    <svg viewBox="0 0 360 264" className={className} aria-hidden="true" fill="none">
      <defs>
        <radialGradient id="ha-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ha-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="ha-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* Ringen */}
      {[118, 92, 66].map((r, i) => (
        <circle key={r} cx={cx} cy={cy} r={r} stroke="#fff" strokeOpacity={0.07 + i * 0.04} strokeWidth="1" />
      ))}
      <circle cx={cx} cy={cy} r="80" fill="url(#ha-glow)" />

      {/* Geluidsgolf links en rechts van de microfoon (gespiegeld) */}
      {[-1, 1].flatMap((side) =>
        BARS.map((h, i) => (
          <rect
            key={`${side}-${i}`}
            x={cx + side * (46 + i * 9) - 2.5}
            y={cy - h / 2}
            width="5"
            height={h}
            rx="2.5"
            fill="url(#ha-bar)"
            fillOpacity={1 - i * 0.07}
            className="hero-bar"
            style={{ animationDelay: `${((i + (side === 1 ? 3 : 0)) % 6) * 0.15}s` }}
          />
        )),
      )}

      {/* Microfoon-orb */}
      <circle cx={cx} cy={cy} r="34" fill="#fff" fillOpacity="0.14" />
      <circle cx={cx} cy={cy} r="24" fill="#fff" />
      <g transform={`translate(${cx - 9} ${cy - 12})`} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="0" width="8" height="14" rx="4" />
        <path d="M1 10a8 8 0 0 0 16 0" />
        <path d="M9 18v5" />
      </g>

      {/* Transcript-kaart */}
      <g className="hero-float">
        <rect x="236" y="20" width="112" height="70" rx="14" fill="url(#ha-card)" stroke="#fff" strokeOpacity="0.25" />
        <circle cx="252" cy="38" r="6" fill="#fff" fillOpacity="0.85" />
        <rect x="264" y="34" width="44" height="4" rx="2" fill="#fff" fillOpacity="0.8" />
        <rect x="264" y="41" width="28" height="3" rx="1.5" fill="#fff" fillOpacity="0.4" />
        <rect x="248" y="54" width="88" height="4" rx="2" fill="#fff" fillOpacity="0.55" />
        <rect x="248" y="63" width="72" height="4" rx="2" fill="#fff" fillOpacity="0.4" />
        <rect x="248" y="72" width="80" height="4" rx="2" fill="#fff" fillOpacity="0.3" />
      </g>

      {/* Notities / acties-kaart */}
      <g className="hero-float hero-float-delay">
        <rect x="14" y="170" width="122" height="78" rx="14" fill="url(#ha-card)" stroke="#fff" strokeOpacity="0.25" />
        {[0, 1, 2].map((r) => (
          <g key={r} transform={`translate(28 ${188 + r * 19})`}>
            <circle cx="5" cy="5" r="6" fill="#fff" fillOpacity={r < 2 ? 0.95 : 0.25} />
            {r < 2 && (
              <path d="M2.4 5.2l1.8 1.8 3.6-3.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <rect x="18" y="3" width={r === 1 ? 58 : 76} height="4" rx="2" fill="#fff" fillOpacity={r < 2 ? 0.7 : 0.35} />
          </g>
        ))}
      </g>

      {/* AI-sparkles */}
      {[
        [300, 128, 9],
        [62, 74, 7],
        [322, 214, 6],
      ].map(([x, y, s], i) => (
        <path
          key={i}
          d={`M${x} ${y - s}C${x + s * 0.15} ${y - s * 0.15} ${x + s * 0.15} ${y - s * 0.15} ${x + s} ${y}C${x + s * 0.15} ${y + s * 0.15} ${x + s * 0.15} ${y + s * 0.15} ${x} ${y + s}C${x - s * 0.15} ${y + s * 0.15} ${x - s * 0.15} ${y + s * 0.15} ${x - s} ${y}C${x - s * 0.15} ${y - s * 0.15} ${x - s * 0.15} ${y - s * 0.15} ${x} ${y - s}Z`}
          fill="#fff"
          fillOpacity={0.9 - i * 0.2}
          className="hero-twinkle"
          style={{ animationDelay: `${i * 0.7}s` }}
        />
      ))}
    </svg>
  );
}
