import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Heart, Sparkles, ShieldCheck } from "lucide-react";
import { BRAND_CONFIGS, COMPLIANCE_DISCLAIMER } from "@/config/brands";

export default function HomePage() {
  const defaultBrand = process.env.NEXT_PUBLIC_DEFAULT_BRAND;
  if (defaultBrand === "pawbridge" || defaultBrand === "auradeck") {
    redirect(`/${defaultBrand}`);
  }

  const paw = BRAND_CONFIGS.pawbridge;
  const aura = BRAND_CONFIGS.auradeck;

  return (
    <div className="ambient-hub min-h-dvh w-full px-4 py-8 text-[#F5EDD9]">
      <div className="mx-auto max-w-[430px] space-y-6">
        <header className="space-y-2 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#1B172B] px-3 py-1 text-[11px] font-medium text-[#E7C967]">
            <Sparkles className="h-3 w-3" />
            Project Echo &amp; Oracle · Dual-Track Engine
          </span>
          <h1 className="font-display text-4xl font-semibold tracking-tight">
            Choose Your Healing Studio
          </h1>
          <p className="text-xs leading-relaxed text-[#B4ACC7]">
            Mobile-first AI emotional visualization micro-SaaS — switch tracks below for A/B market testing or bind each brand to its own TikTok Bio domain.
          </p>
        </header>

        {/* Track A: PawBridge */}
        <Link
          href="/pawbridge"
          className="group block overflow-hidden rounded-[28px] border border-[#D4A373]/30 bg-[#FAF7F2] text-[#2A221C] shadow-xl transition hover:-translate-y-0.5"
        >
          <div className="relative h-48 w-full overflow-hidden">
            <img
              src={paw.afterImage}
              alt="PawBridge Preview"
              className="h-full w-full object-cover object-[50%_22%] transition duration-500 group-hover:scale-105"
            />
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#2A221C]/85 px-3 py-1 text-[11px] font-semibold text-[#FAF7F2] backdrop-blur-sm">
              <Heart className="h-3 w-3 fill-current text-[#E8BC8A]" />
              Track A · Pet Memorial
            </span>
          </div>
          <div className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">
                {paw.name}
              </h2>
              <span className="rounded-full bg-[#F2E7D8] px-2.5 py-0.5 text-xs font-semibold text-[#8D5D2E]">
                $14.99 – $19.99
              </span>
            </div>
            <p className="mt-0.5 text-[11px] font-medium text-[#8D5D2E]">
              {paw.chineseSubtitle}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#5F534A]">
              {paw.tagline}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A221C]">
              <span>Enter PawBridge Studio</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </Link>

        {/* Track B: AuraDeck */}
        <Link
          href="/auradeck"
          className="group block overflow-hidden rounded-[28px] border border-[#D4AF37]/30 bg-[#121020] text-[#F5EDD9] shadow-xl transition hover:-translate-y-0.5"
        >
          <div className="relative h-48 w-full overflow-hidden">
            <img
              src={aura.afterImage}
              alt="AuraDeck Preview"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#0A0912]/85 px-3 py-1 text-[11px] font-semibold text-[#E7C967] ring-1 ring-[#D4AF37]/40 backdrop-blur-sm">
              <Sparkles className="h-3 w-3" />
              Track B · Custom Oracle Deck
            </span>
          </div>
          <div className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">
                {aura.name}
              </h2>
              <span className="rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-xs font-semibold text-[#E7C967]">
                $4.99 / $9.99 mo
              </span>
            </div>
            <p className="mt-0.5 text-[11px] font-medium text-[#D4AF37]">
              {aura.chineseSubtitle}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#B4ACC7]">
              {aura.tagline}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E7C967]">
              <span>Enter AuraDeck Studio</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </Link>

        {/* Compliance Footer */}
        <footer className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-[11px] leading-relaxed text-[#9E95B0]">
          <div className="mb-1.5 flex items-center gap-1.5 font-medium text-[#E7C967]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Privacy &amp; Wellness Disclaimer
          </div>
          <p>{COMPLIANCE_DISCLAIMER}</p>
        </footer>
      </div>
    </div>
  );
}
