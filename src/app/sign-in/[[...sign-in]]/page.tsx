import { SignIn } from "@clerk/nextjs";
import HeroArt from "@/components/visual/HeroArt";
import HeroBackground from "@/components/visual/HeroBackground";
import BrandMark from "@/components/layout/BrandMark";
import { brand } from "@/lib/brand";

export default function SignInPage() {
  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-[1.1fr_1fr]">
      {/* Beeldkant */}
      <div className="relative hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <HeroBackground />
        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">{brand.orgName ?? brand.appName}</p>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <HeroArt className="h-auto w-full text-indigo-600" />
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">
            Elke meeting vastgelegd, samengevat en opgevolgd.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-white/75">
            Opnemen, transcriberen en direct een verslag met actiepunten. Jij houdt je aandacht bij het gesprek.
          </p>
        </div>
      </div>

      {/* Inlogkant */}
      <div className="flex flex-col items-center justify-center gap-8 bg-[var(--background)] px-4 py-10">
        <BrandMark />
        <SignIn
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "shadow-card-hover border border-gray-200/80 rounded-2xl",
            },
          }}
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/"
        />
      </div>
    </div>
  );
}
