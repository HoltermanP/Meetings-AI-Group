/** Rustige achtergrond voor een lichte kop: zachte tint en een fijn stippenpatroon. Volgt de huisstijl-variabelen. */
export default function HeroBackground() {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 100% at 100% 0%, color-mix(in oklab, var(--color-indigo-50) 90%, transparent) 0%, transparent 70%), #fff",
        }}
      />
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: "radial-gradient(var(--color-gray-200) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
          maskImage: "radial-gradient(ellipse 50% 90% at 85% 50%, #000 10%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 50% 90% at 85% 50%, #000 10%, transparent 75%)",
        }}
      />
    </>
  );
}
