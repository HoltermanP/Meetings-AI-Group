/** Achtergrondlagen voor een gekleurde hero: kleurverloop, rasterpatroon en korrel. Volgt de huisstijl-variabelen. */
export default function HeroBackground() {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 90% at 0% 0%, color-mix(in oklab, var(--color-violet-500) 85%, transparent) 0%, transparent 60%)," +
            "radial-gradient(ellipse 60% 80% at 100% 100%, color-mix(in oklab, var(--color-indigo-400) 70%, transparent) 0%, transparent 60%)," +
            "linear-gradient(135deg, var(--color-indigo-600) 0%, var(--color-indigo-800) 100%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage: "radial-gradient(ellipse at 70% 40%, #000 20%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 70% 40%, #000 20%, transparent 70%)",
        }}
      />
      <div className="bg-grain absolute inset-0" />
    </>
  );
}
