import type { BrandId } from "@/types/order";

export const COMPLIANCE_DISCLAIMER =
  "For entertainment, mindfulness, and self-reflection purposes only. Not a substitute for professional medical or psychological counseling.";

export const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "a1460193909@gmail.com";

export interface ArtStyleOption {
  id: string;
  label: string;
  tagline: string;
  swatch: string;
}

export interface PricingTier {
  id: string;
  name: string;
  badge?: string;
  priceCents: number;
  billingCycle: "one_time" | "monthly";
  priceDisplay: string;
  originalPriceDisplay?: string;
  savingsBadge?: string;
  sublabel: string;
  assetCount: number;
  features: string[];
  highlighted?: boolean;
  envVariantKey: string;
  creemProductEnvKey: string;
}

export interface HighlightItem {
  id: string;
  title: string;
  tag: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BrandConfig {
  id: BrandId;
  name: string;
  chineseSubtitle: string;
  tagline: string;
  badgeText: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  ctaLabel: string;
  secondaryNote: string;
  beforeLabel: string;
  afterLabel: string;
  beforeImage: string;
  afterImage: string;
  sampleGallery: Array<{ src: string; caption: string }>;
  artStyles: ArtStyleOption[];
  moods?: string[];
  focusAreas?: string[];
  tiers: PricingTier[];
  highlights: HighlightItem[];
  faqs: FaqItem[];
  howItWorks: Array<{ step: string; title: string; desc: string }>;
  previewTitle: string;
  letterHeading: string;
  posterCaptionPrefix: string;
  footerDisclaimer: string;
  theme: "light" | "dark";
}

export const BRAND_CONFIGS: Record<BrandId, BrandConfig> = {
  pawbridge: {
    id: "pawbridge",
    name: "PawBridge",
    chineseSubtitle: "爪印之桥 · 宠物彩虹桥重逢视觉与跨时空回信",
    tagline: "Turn one everyday photo into a sunlit Rainbow Bridge reunion.",
    badgeText: "Custom AI Pet Memorial Studio · Free Preview First",
    heroTitle: "See them bathed in",
    heroHighlight: "golden light again.",
    heroSubtitle:
      "Upload 1–3 everyday photos of your dog or cat. Receive museum-grade sunlit memorial portraits and a deeply personal first-person letter written in their voice.",
    ctaLabel: "Create Your Free Preview",
    secondaryNote: "Free watermarked preview + first 3 lines in ~20 seconds",
    beforeLabel: "Everyday Photo",
    afterLabel: "PawBridge Art",
    beforeImage: "/samples/paw-before.jpg",
    afterImage: "/samples/paw-after-1.jpg",
    sampleGallery: [
      { src: "/samples/paw-after-1.jpg", caption: "Sunlit Wildflower Meadow" },
      { src: "/samples/paw-after-2.jpg", caption: "Rainbow Bridge Cloud Sanctuary" },
      { src: "/samples/paw-after-3.jpg", caption: "Golden Hour Garden Path" },
      { src: "/samples/paw-after-4.jpg", caption: "Twilight Firefly Keepsake" },
    ],
    artStyles: [
      {
        id: "sunlit-meadow",
        label: "Sunlit Meadow",
        tagline: "Warm golden-hour wildflowers & soft sunbeams",
        swatch: "from-amber-200 via-orange-100 to-emerald-100",
      },
      {
        id: "cloud-sanctuary",
        label: "Cloud Sanctuary",
        tagline: "Pastel sunset clouds & gentle rainbow mist",
        swatch: "from-rose-200 via-amber-100 to-sky-100",
      },
      {
        id: "watercolor-storybook",
        label: "Watercolor Storybook",
        tagline: "Delicate fine-art paper texture & tender warmth",
        swatch: "from-orange-100 via-yellow-50 to-stone-200",
      },
      {
        id: "golden-hour-film",
        label: "Golden Hour 35mm",
        tagline: "Nostalgic warm film bokeh & floating dandelions",
        swatch: "from-amber-300 via-yellow-100 to-amber-50",
      },
    ],
    tiers: [
      {
        id: "pawbridge_trio",
        name: "Keepsake Quartet",
        priceCents: 1499,
        billingCycle: "one_time",
        priceDisplay: "$14.99",
        originalPriceDisplay: "$24.00",
        savingsBadge: "Save 38%",
        sublabel: "One-time purchase · No subscription",
        assetCount: 4,
        features: [
          "4 watermark-free 3000×3000px HD portraits",
          "Complete first-person letter from your pet",
          "1080×1920 Instagram Story memorial poster",
          "Backup delivery email + 7-day private vault",
        ],
        envVariantKey: "LEMONSQUEEZY_VARIANT_PAWBRIDGE_TRIO",
        creemProductEnvKey: "CREEM_PRODUCT_PAWBRIDGE_TRIO",
      },
      {
        id: "pawbridge_complete",
        name: "Complete Memory Pack",
        badge: "COMPLETE COLLECTION",
        priceCents: 1999,
        billingCycle: "one_time",
        priceDisplay: "$19.99",
        originalPriceDisplay: "$39.00",
        savingsBadge: "Launch Offer · Save 49%",
        sublabel: "One-time purchase · Print-ready 300 DPI",
        assetCount: 8,
        highlighted: true,
        features: [
          "8 watermark-free 3000×3000px HD art scenes",
          "Exact coat, markings & soulful eye fidelity",
          "Full first-person letter tailored to their quirks",
          "1-tap Save to Photos + IG Story Poster Maker",
          "Instant email backup · Auto-deleted after 7 days",
        ],
        envVariantKey: "LEMONSQUEEZY_VARIANT_PAWBRIDGE_COMPLETE",
        creemProductEnvKey: "CREEM_PRODUCT_PAWBRIDGE_COMPLETE",
      },
    ],
    highlights: [
      {
        id: "h1",
        title: "Identity-Preserving Artwork",
        tag: "Coat & Expression",
        description:
          "Upload 1–3 everyday photos and share their quirks so each scene preserves their familiar coat pattern, ears, and soulful expression.",
      },
      {
        id: "h2",
        title: "Print-Ready 3000×3000px Files",
        tag: "Frame & Canvas Ready",
        description:
          "Every unlocked portrait is delivered without watermarks at 3000×3000px resolution alongside a 1080×1920 vertical keepsake poster.",
      },
      {
        id: "h3",
        title: "Instant Vault & 7-Day Privacy",
        tag: "Auto-Deleted",
        description:
          "Open your private delivery vault immediately after checkout with a backup email link. Uploaded photos and art are auto-deleted after 7 days.",
      },
    ],
    faqs: [
      {
        question: "Will it actually look like my pet?",
        answer:
          "Yes. Our identity-preserving Flux pipeline locks onto your pet's coat pattern, ear shape, markings, and expression from your uploaded photos before painting the healing scene.",
      },
      {
        question: "What happens to my photos after generation?",
        answer:
          "Privacy comes first. All uploaded photos and generated portraits are stored in an encrypted private vault and automatically deleted after 7 days.",
      },
      {
        question: "Can I print the portraits as a frame or canvas?",
        answer:
          "Every unlocked portrait is delivered at 3000×3000px (print-ready up to 12×12 inches at crisp photo quality) with zero watermarks.",
      },
    ],
    howItWorks: [
      {
        step: "01",
        title: "Upload 1–3 Photos",
        desc: "Even an old blurry living-room snapshot works.",
      },
      {
        step: "02",
        title: "Share Little Quirks",
        desc: "Their name, favorite nap spot, or silly habits.",
      },
      {
        step: "03",
        title: "Preview & Unlock",
        desc: "See your preview free, then unlock the full HD pack.",
      },
    ],
    previewTitle: "Your Preview from Beyond the Bridge",
    letterHeading: "A Letter Across the Sunlight",
    posterCaptionPrefix: "Always in warm light",
    footerDisclaimer:
      "Custom AI pet memorial artwork and first-person keepsake letters created for personal remembrance. All uploaded photos and generated portraits are automatically deleted after 7 days.",
    theme: "light",
  },

  auradeck: {
    id: "auradeck",
    name: "AuraDeck",
    chineseSubtitle: "灵光牌阵 · 动态心理投射与定制艺术神谕卡",
    tagline: "Turn midnight overthinking into a bespoke gold-foil oracle card.",
    badgeText: "Bespoke Gold-Foil Oracle Studio · Free Preview First",
    heroTitle: "Draw an oracle card",
    heroHighlight: "painted for tonight.",
    heroSubtitle:
      "Whisper what's keeping you awake. AuraDeck synthesizes your emotional moment into a one-of-a-kind Art Nouveau oracle artwork, lock-screen wallpaper, and gentle psychological reflection.",
    ctaLabel: "Draw Your Free Preview Card",
    secondaryNote: "Free watermarked card + opening reflection in ~20 seconds",
    beforeLabel: "2 AM Spiral",
    afterLabel: "Your Custom Card",
    beforeImage: "/samples/aura-before.jpg",
    afterImage: "/samples/aura-after-1.jpg",
    sampleGallery: [
      { src: "/samples/aura-after-1.jpg", caption: "The Still Water Lotus · Vintage Gold Foil" },
      { src: "/samples/aura-after-2.jpg", caption: "The Midnight Compass · Celestial Filigree" },
      { src: "/samples/aura-after-3.jpg", caption: "The Quiet Jasmine · Botanical Ink" },
    ],
    artStyles: [
      {
        id: "vintage-gold-foil",
        label: "Vintage Gold Foil",
        tagline: "Obsidian midnight ink & luminous antique gold leaf",
        swatch: "from-amber-400 via-yellow-600 to-slate-900",
      },
      {
        id: "celestial-art-nouveau",
        label: "Celestial Art Nouveau",
        tagline: "Mucha-inspired filigree arches & starry constellations",
        swatch: "from-indigo-500 via-amber-300 to-slate-950",
      },
      {
        id: "ethereal-watercolor",
        label: "Ethereal Watercolor",
        tagline: "Moonlit plum washes & delicate gilded halos",
        swatch: "from-purple-400 via-fuchsia-900 to-slate-950",
      },
      {
        id: "botanical-ink",
        label: "Botanical Ink & Gold",
        tagline: "Fine nocturnal flora & sacred geometric lines",
        swatch: "from-emerald-700 via-amber-400 to-zinc-950",
      },
    ],
    moods: [
      "At a Crossroads",
      "Sleepless Overthinking",
      "Quiet Heartache",
      "Ready for a New Chapter",
      "Seeking Grounding",
    ],
    focusAreas: [
      "Love & Connection",
      "Career & Direction",
      "Inner Peace",
      "Letting Go",
    ],
    tiers: [
      {
        id: "auradeck_single",
        name: "Single Deep Reading",
        priceCents: 499,
        billingCycle: "one_time",
        priceDisplay: "$4.99",
        originalPriceDisplay: "$9.99",
        savingsBadge: "50% Intro Offer",
        sublabel: "One-time unlock · Instant delivery",
        assetCount: 4,
        features: [
          "Watermark-free 3000px custom oracle card art",
          "3 matched phone lock-screen wallpaper crops",
          "Complete 3-part reflection (Mirror, Shift, Step)",
          "1-tap Instagram Story & TikTok card poster",
        ],
        envVariantKey: "LEMONSQUEEZY_VARIANT_AURADECK_SINGLE",
        creemProductEnvKey: "CREEM_PRODUCT_AURADECK_SINGLE",
      },
      {
        id: "auradeck_unlimited",
        name: "Sanctuary Membership",
        badge: "BEST VALUE · FOUNDING RATE",
        priceCents: 999,
        billingCycle: "monthly",
        priceDisplay: "$9.99",
        originalPriceDisplay: "$19.99",
        savingsBadge: "Save 50% Monthly",
        sublabel: "Per month · Cancel anytime in 1 click",
        assetCount: 4,
        highlighted: true,
        features: [
          "Unlimited custom oracle cards & HD wallpapers",
          "All 4 luxury Art Nouveau & Watercolor decks",
          "Deep reflective journaling prompts every draw",
          "Priority generation + instant email archive",
        ],
        envVariantKey: "LEMONSQUEEZY_VARIANT_AURADECK_UNLIMITED",
        creemProductEnvKey: "CREEM_PRODUCT_AURADECK_UNLIMITED",
      },
    ],
    highlights: [
      {
        id: "a1",
        title: "Bespoke Art Nouveau Card Art",
        tag: "Custom Foil Deck",
        description:
          "Your personal mood and reflection prompt a unique 3000px oracle illustration crafted in gold-foil, celestial, or botanical ink style.",
      },
      {
        id: "a2",
        title: "Lock-Screen & Story Formats",
        tag: "Instant Download",
        description:
          "Unlock matched vertical phone wallpapers, a calm 3-part written reflection, and a ready-to-save Story poster in one tap.",
      },
      {
        id: "a3",
        title: "Private & Ephemeral Storage",
        tag: "7-Day Auto-Delete",
        description:
          "Your written reflections stay strictly private—never published or used for model training—and are purged automatically after 7 days.",
      },
    ],
    faqs: [
      {
        question: "Is this automated fortune-telling?",
        answer:
          "No. AuraDeck is a visual mindfulness and reflective journaling tool inspired by symbolic archetypes—designed to help you pause, see your feelings clearly, and choose a calm next step.",
      },
      {
        question: "Are my personal thoughts kept private?",
        answer:
          "Completely. Your reflections are never shown publicly or used to train models, and all generated data is automatically purged after 7 days.",
      },
      {
        question: "Can I use the card as my phone wallpaper?",
        answer:
          "Yes! Every unlock includes high-resolution card artwork plus vertical lock-screen and Instagram Story formats ready for 1-tap saving.",
      },
    ],
    howItWorks: [
      {
        step: "01",
        title: "Name the Moment",
        desc: "Write what's on your heart—messy thoughts welcome.",
      },
      {
        step: "02",
        title: "Choose Your Deck Aesthetic",
        desc: "Vintage Gold Foil, Celestial, or Ethereal Watercolor.",
      },
      {
        step: "03",
        title: "Reveal & Reflect",
        desc: "Preview your card free, then unlock the full reading & wallpapers.",
      },
    ],
    previewTitle: "Your Card Has Emerged",
    letterHeading: "Deep Reflection & Guidance",
    posterCaptionPrefix: "Drawn in stillness",
    footerDisclaimer: COMPLIANCE_DISCLAIMER,
    theme: "dark",
  },
};

export function getBrandConfig(brand: BrandId): BrandConfig {
  return BRAND_CONFIGS[brand];
}

export function getTierById(brand: BrandId, tierId: string): PricingTier | undefined {
  return BRAND_CONFIGS[brand].tiers.find((t) => t.id === tierId);
}
