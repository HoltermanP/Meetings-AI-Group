/**
 * Decoratieve kop voor een meetingkaart: kleurverloop met een geluidsgolf
 * die per meeting uniek is (afgeleid van het id).
 */
function seeded(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export default function CardCover({ id, color }: { id: string; color?: string | null }) {
  const rand = seeded(id);
  const count = 42;
  const bars = Array.from({ length: count }, (_, i) => {
    // Golf met een omhullende zodat het midden voller is
    const env = Math.sin((i / (count - 1)) * Math.PI) * 0.7 + 0.3;
    // Afronden: voorkomt hydration-verschillen in de laatste decimaal tussen server en browser
    return Math.round(Math.max(0.12, env * (0.35 + rand() * 0.65)) * 100) / 100;
  });
  const base = color ?? "var(--color-indigo-500)";
  return (
    <div
      className="relative h-14 overflow-hidden"
      style={{ background: `color-mix(in oklab, ${base} 8%, #fff)` }}
    >
      <svg viewBox={`0 0 ${count * 6} 60`} preserveAspectRatio="none" className="absolute inset-x-4 bottom-0 h-10 w-[calc(100%-2rem)]" aria-hidden="true">
        {bars.map((b, i) => (
          <rect key={i} x={i * 6 + 1} y={Math.round(60 - b * 56)} width="3" height={Math.round(b * 56)} rx="1.5" fill={base} fillOpacity={Math.round((0.15 + b * 0.25) * 100) / 100} />
        ))}
      </svg>
    </div>
  );
}
