import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Lock,
  Sparkles,
  Star,
} from "lucide-react";
import type { BrandConfig } from "@/config/brands";
import { BeforeAfterSlider } from "@/components/shared/BeforeAfterSlider";
import { StickyCtaBar } from "@/components/landing/StickyCtaBar";
import { FunnelEventTrigger } from "@/components/shared/FunnelEventTrigger";

export function BrandLanding({ brand }: { brand: BrandConfig }) {
  const isDark = brand.theme === "dark";

  return (
    <div className="pb-4">
      <FunnelEventTrigger brand={brand.id} event="landing_view" />
      {/* Hero Section */}
      <section className="px-5 pt-6 pb-6">
        <div
          className={`mb-4 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${
            isDark
              ? "border-[#D4AF37]/30 bg-[#171426] text-[#E7C967]"
              : "border-[#B88450]/30 bg-white text-[#8D5D2E] shadow-2xs"
          }`}
        >
          <Sparkles className="h-3 w-3" />
          <span>{brand.badgeText}</span>
        </div>

        <h1 className="font-display text-[38px] leading-[1.06] font-semibold tracking-tight">
          {brand.heroTitle}{" "}
          <span
            className={`italic ${
              isDark ? "text-[#E7C967]" : "text-[#A76E38]"
            }`}
          >
            {brand.heroHighlight}
          </span>
        </h1>

        <p
          className={`mt-3 text-[14px] leading-relaxed ${
            isDark ? "text-[#B4ACC7]" : "text-[#5F534A]"
          }`}
        >
          {brand.heroSubtitle}
        </p>

        {/* Hero Before/After Interactive Comparison Slider */}
        <div className="mt-5">
          <BeforeAfterSlider
            beforeSrc={brand.beforeImage}
            afterSrc={brand.afterImage}
            beforeLabel={brand.beforeLabel}
            afterLabel={brand.afterLabel}
            theme={brand.theme}
          />
        </div>

        {/* Primary CTA */}
        <div id="hero-primary-cta" className="mt-5 space-y-2.5">
          <Link
            href={`/${brand.id}/create`}
            className={`flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-[15px] font-semibold shadow-lg transition active:scale-[0.98] ${
              isDark
                ? "bg-gradient-to-r from-[#D4AF37] via-[#E8CC70] to-[#C89F2B] text-[#0A0912] shadow-[#D4AF37]/20"
                : "bg-[#2A221C] text-[#FAF7F2] shadow-[#2A221C]/20 hover:bg-[#3A3028]"
            }`}
          >
            <span>{brand.ctaLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <p
            className={`flex items-center justify-center gap-1.5 text-center text-[11px] ${
              isDark ? "text-[#9A91AE]" : "text-[#7A6D62]"
            }`}
          >
            <Lock className="h-3 w-3" />
            {brand.secondaryNote}
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-5 py-6">
        <p
          className={`mb-3 text-[11px] font-semibold tracking-[0.18em] uppercase ${
            isDark ? "text-[#D4AF37]" : "text-[#A76E38]"
          }`}
        >
          3 Simple Steps
        </p>
        <div className="grid grid-cols-3 gap-2.5">
          {brand.howItWorks.map((item) => (
            <div
              key={item.step}
              className={`rounded-2xl border p-3 ${
                isDark
                  ? "border-[#D4AF37]/15 bg-[#141222]"
                  : "border-[#B88450]/18 bg-white shadow-2xs"
              }`}
            >
              <span
                className={`font-display text-lg font-bold ${
                  isDark ? "text-[#E7C967]" : "text-[#B88450]"
                }`}
              >
                {item.step}
              </span>
              <h3 className="mt-1 text-xs font-semibold leading-snug">
                {item.title}
              </h3>
              <p
                className={`mt-1 text-[11px] leading-snug ${
                  isDark ? "text-[#9F96B3]" : "text-[#74675D]"
                }`}
              >
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Sample Art Gallery Strip */}
      <section className="py-5">
        <div className="mb-3 flex items-end justify-between px-5">
          <div>
            <p
              className={`text-[11px] font-semibold tracking-[0.18em] uppercase ${
                isDark ? "text-[#D4AF37]" : "text-[#A76E38]"
              }`}
            >
              Artwork Gallery
            </p>
            <h2 className="font-display text-2xl font-semibold">
              Crafted to frame &amp; keep
            </h2>
          </div>
        </div>

        <div className="flex gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
          {brand.sampleGallery.map((item, idx) => (
            <div
              key={idx}
              className={`w-[210px] shrink-0 overflow-hidden rounded-2xl border ${
                isDark
                  ? "border-[#D4AF37]/20 bg-[#141222]"
                  : "border-[#B88450]/20 bg-white shadow-xs"
              }`}
            >
              <div className="aspect-square w-full overflow-hidden">
                <img
                  src={item.src}
                  alt={item.caption}
                  className="h-full w-full object-cover"
                />
              </div>
              <p
                className={`px-3 py-2.5 text-xs font-medium ${
                  isDark ? "text-[#E7DEC7]" : "text-[#4A3E35]"
                }`}
              >
                {item.caption}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Social Proof / Testimonials */}
      <section className="px-5 py-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p
              className={`text-[11px] font-semibold tracking-[0.18em] uppercase ${
                isDark ? "text-[#D4AF37]" : "text-[#A76E38]"
              }`}
            >
              Real Reactions
            </p>
            <h2 className="font-display text-2xl font-semibold">
              Why people keep coming back
            </h2>
          </div>
          <div className="flex items-center gap-0.5 text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-current" />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {brand.testimonials.map((t) => (
            <article
              key={t.id}
              className={`rounded-2xl border p-4 ${
                isDark
                  ? "border-[#D4AF37]/15 bg-[#141222]"
                  : "border-[#B88450]/18 bg-white shadow-2xs"
              }`}
            >
              <p
                className={`text-[13.5px] leading-relaxed ${
                  isDark ? "text-[#EBE3CE]" : "text-[#382E26]"
                }`}
              >
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="mt-3 flex items-center justify-between text-[11px]">
                <span className="font-semibold">
                  {t.author}{" "}
                  <span className="font-normal opacity-65">{t.handle}</span>
                </span>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 ${
                    isDark
                      ? "bg-[#D4AF37]/12 text-[#E7C967]"
                      : "bg-[#F3ECE2] text-[#8D5D2E]"
                  }`}
                >
                  {t.context}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Pricing Transparency Preview */}
      <section className="px-5 py-6">
        <p
          className={`text-[11px] font-semibold tracking-[0.18em] uppercase ${
            isDark ? "text-[#D4AF37]" : "text-[#A76E38]"
          }`}
        >
          Simple Pricing
        </p>
        <h2 className="font-display text-2xl font-semibold">
          Preview free, unlock only if you love it
        </h2>

        <div className="mt-4 space-y-3">
          {brand.tiers.map((tier) => (
            <div
              key={tier.id}
              className={`relative rounded-2xl border p-4 ${
                tier.highlighted
                  ? isDark
                    ? "border-[#D4AF37] bg-gradient-to-b from-[#1D1930] to-[#141222] shadow-lg shadow-[#D4AF37]/10"
                    : "border-[#B88450] bg-white shadow-md shadow-[#B88450]/15 ring-1 ring-[#B88450]/30"
                  : isDark
                  ? "border-white/10 bg-[#12101F]"
                  : "border-[#B88450]/20 bg-white/80"
              }`}
            >
              {tier.badge && (
                <span
                  className={`mb-2 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                    isDark
                      ? "bg-[#D4AF37] text-[#0A0912]"
                      : "bg-[#B88450] text-white"
                  }`}
                >
                  {tier.badge}
                </span>
              )}
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold">{tier.name}</h3>
                <div className="flex items-baseline gap-1.5 text-right">
                  {tier.originalPriceDisplay && (
                    <span className="font-price text-sm line-through opacity-45">
                      {tier.originalPriceDisplay}
                    </span>
                  )}
                  <span className="font-price text-2xl font-bold">
                    {tier.priceDisplay}
                  </span>
                  {tier.billingCycle === "monthly" && (
                    <span className="text-xs opacity-70">/mo</span>
                  )}
                </div>
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-1.5">
                <p
                  className={`text-xs ${
                    isDark ? "text-[#A69DB8]" : "text-[#7A6D62]"
                  }`}
                >
                  {tier.sublabel}
                </p>
                {tier.savingsBadge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isDark
                        ? "bg-emerald-400/15 text-emerald-300"
                        : "bg-emerald-700/10 text-emerald-800"
                    }`}
                  >
                    {tier.savingsBadge}
                  </span>
                )}
              </div>
              <ul className="mt-3 space-y-1.5">
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2 text-xs">
                    <Check
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isDark ? "text-[#E7C967]" : "text-[#A76E38]"
                      }`}
                    />
                    <span className="opacity-90">{feat}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={`/${brand.id}/create?tier=${tier.id}`}
                className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold transition active:scale-[0.98] ${
                  tier.highlighted
                    ? isDark
                      ? "bg-[#D4AF37] text-[#0A0912] hover:bg-[#E7C967]"
                      : "bg-[#2A221C] text-[#FAF7F2] hover:bg-[#3B3028]"
                    : isDark
                    ? "border border-[#D4AF37]/35 bg-[#1B172C] text-[#E7C967] hover:bg-[#241E3A]"
                    : "border border-[#B88450]/35 bg-[#F6EFE5] text-[#6E4927] hover:bg-[#EDE2D3]"
                }`}
              >
                <span>Choose {tier.name} · {tier.priceDisplay}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="px-5 py-4">
        <h2 className="font-display mb-3 text-2xl font-semibold">
          Common questions
        </h2>
        <div className="space-y-2.5">
          {brand.faqs.map((faq) => (
            <details
              key={faq.question}
              className={`group rounded-2xl border px-4 py-3 ${
                isDark
                  ? "border-[#D4AF37]/15 bg-[#141222]"
                  : "border-[#B88450]/18 bg-white"
              }`}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold">
                <span>{faq.question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p
                className={`mt-2.5 text-xs leading-relaxed ${
                  isDark ? "text-[#ACA3BE]" : "text-[#675A50]"
                }`}
              >
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Smart Sticky Bottom Conversion Bar (appears only after hero CTA scrolls out of view) */}
      <StickyCtaBar
        href={`/${brand.id}/create`}
        label={brand.ctaLabel}
        isDark={isDark}
      />
    </div>
  );
}
