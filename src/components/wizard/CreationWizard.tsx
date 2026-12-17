"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ImagePlus,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import type { BrandConfig } from "@/config/brands";
import type { PublicOrderDTO } from "@/types/order";
import {
  getOrCreateFunnelSession,
  trackClientFunnelEvent,
} from "@/lib/analytics/client";

async function resizeFileToDataUrl(file: File, maxDim = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to read photo"));
    reader.readAsDataURL(file);
  });
}

export function CreationWizard({
  brand,
  initialTierId,
}: {
  brand: BrandConfig;
  initialTierId?: string;
}) {
  const router = useRouter();
  const isDark = brand.theme === "dark";
  const isPaw = brand.id === "pawbridge";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // PawBridge fields
  const [photos, setPhotos] = useState<string[]>([]);
  const [petName, setPetName] = useState("");
  const [speciesOrBreed, setSpeciesOrBreed] = useState("");
  const [personalityQuirks, setPersonalityQuirks] = useState("");
  const [favoriteMemory, setFavoriteMemory] = useState("");

  // AuraDeck fields
  const [dilemma, setDilemma] = useState("");
  const [mood, setMood] = useState(brand.moods?.[0] || "At a Crossroads");
  const [seekerName, setSeekerName] = useState("");
  const [focusArea, setFocusArea] = useState(brand.focusAreas?.[0] || "Inner Peace");

  // Shared style & paywall fields
  const [artStyle, setArtStyle] = useState(brand.artStyles[0].id);
  const [previewOrder, setPreviewOrder] = useState<PublicOrderDTO | null>(null);
  const matchedInitialTier = brand.tiers.find((t) => t.id === initialTierId)?.id;
  const [selectedTierId, setSelectedTierId] = useState(
    matchedInitialTier ||
      brand.tiers.find((t) => t.highlighted)?.id ||
      brand.tiers[0].id
  );
  const [email, setEmail] = useState("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [reserveSeconds, setReserveSeconds] = useState(15 * 60);

  useEffect(() => {
    trackClientFunnelEvent({
      brand: brand.id,
      event: "wizard_start",
      dedupeKey: `wizard_start_${brand.id}`,
    });
  }, [brand.id]);

  // Calming 15-minute HD render slot reservation countdown once Step 3 preview is ready
  useEffect(() => {
    if (step !== 3 || !previewOrder) return;
    setReserveSeconds(15 * 60);
    const timer = setInterval(() => {
      setReserveSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, previewOrder]);

  const formattedTimer = `${String(Math.floor(reserveSeconds / 60)).padStart(
    2,
    "0"
  )}:${String(reserveSeconds % 60).padStart(2, "0")}`;

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    const remaining = 3 - photos.length;
    const selected = Array.from(files).slice(0, remaining);
    try {
      const encoded = await Promise.all(
        selected.map((f) => resizeFileToDataUrl(f, 900))
      );
      setPhotos((prev) => [...prev, ...encoded].slice(0, 3));
    } catch {
      setError("Could not read one of your photos. Please try JPG or PNG.");
    }
  };

  const handleUseSampleInput = () => {
    setError(null);
    if (isPaw) {
      setPhotos(["/samples/paw-before.jpg"]);
      setPetName("Milo");
      setSpeciesOrBreed("Golden Retriever");
      setPersonalityQuirks("stealing warm socks from the laundry basket and leaning against my knees");
      setFavoriteMemory("our quiet Sunday mornings watching sunlight spill across the living room rug");
    } else {
      setDilemma(
        "I feel torn between staying in a comfortable chapter that no longer fits and taking a quiet leap into something unfamiliar."
      );
      setMood("At a Crossroads");
      setFocusArea("Career & Direction");
      setSeekerName("Maya");
    }
  };

  const handleNextFromStep1 = () => {
    setError(null);
    if (isPaw && photos.length === 0) {
      setError("Please upload at least 1 photo of your pet (or tap 'Try with sample photo').");
      return;
    }
    if (!isPaw && dilemma.trim().length < 6) {
      setError("Write a sentence or two about what's on your mind tonight.");
      return;
    }
    trackClientFunnelEvent({
      brand: brand.id,
      event: "wizard_step2",
      dedupeKey: `wizard_step2_${brand.id}`,
    });
    setStep(2);
  };

  const handleGeneratePreview = async () => {
    setError(null);
    if (isPaw) {
      if (!petName.trim()) {
        setError("Please share your pet's name.");
        return;
      }
      if (personalityQuirks.trim().length < 4) {
        setError("Tell us one tiny quirk or habit so their letter feels truly theirs.");
        return;
      }
    }

    setIsGenerating(true);
    setStep(3);

    const payload = isPaw
      ? {
          brand: "pawbridge" as const,
          petName: petName.trim(),
          speciesOrBreed: speciesOrBreed.trim() || "Beloved Companion",
          personalityQuirks: personalityQuirks.trim(),
          favoriteMemory: favoriteMemory.trim(),
          artStyle,
          uploadedPhotos: photos,
        }
      : {
          brand: "auradeck" as const,
          seekerName: seekerName.trim(),
          dilemma: dilemma.trim(),
          mood,
          artStyle,
          focusArea,
        };

    try {
      const analytics = getOrCreateFunnelSession();
      const res = await fetch("/api/orders/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, analytics }),
      });
      const data = (await res.json()) as { order?: PublicOrderDTO; error?: string };
      if (!res.ok || !data.order) {
        throw new Error(data.error || "Failed to generate preview");
      }
      setPreviewOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
      setStep(2);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUnlockCheckout = async () => {
    if (!previewOrder) return;
    setError(null);
    setCheckoutError(null);
    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setCheckoutError("Please enter a valid email address (or leave blank to enter it at checkout).");
      return;
    }

    setIsCheckingOut(true);
    try {
      const analytics = getOrCreateFunnelSession();
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: previewOrder.id,
          tierId: selectedTierId,
          email: trimmedEmail,
          analytics,
        }),
      });
      const data = (await res.json()) as { checkoutUrl?: string; error?: string };
      if (!res.ok || !data.checkoutUrl) {
        throw new Error(data.error || "Could not start checkout");
      }

      if (data.checkoutUrl.startsWith("/")) {
        router.push(data.checkoutUrl);
      } else {
        window.location.href = data.checkoutUrl;
      }
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Checkout failed.");
      setIsCheckingOut(false);
    }
  };

  const inputBase = isDark
    ? "w-full rounded-2xl border border-[#D4AF37]/25 bg-[#141222] px-4 py-3 text-sm text-[#F5EDD9] placeholder:text-[#7E7691] focus:border-[#D4AF37] focus:outline-none"
    : "w-full rounded-2xl border border-[#B88450]/25 bg-white px-4 py-3 text-sm text-[#2A221C] placeholder:text-[#9D8E82] focus:border-[#B88450] focus:outline-none";

  return (
    <div className="px-5 pt-5 pb-12">
      {/* Step Progress Header */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold tracking-wider uppercase">
          <span className={isDark ? "text-[#E7C967]" : "text-[#986535]"}>
            Step {step} of 3
          </span>
          <span className="opacity-65">
            {step === 1
              ? isPaw
                ? "Upload Photos"
                : "Your Reflection"
              : step === 2
              ? "Personalize & Style"
              : "Preview & Unlock"}
          </span>
        </div>
        <div
          className={`h-1.5 w-full overflow-hidden rounded-full ${
            isDark ? "bg-white/10" : "bg-[#E8DDD0]"
          }`}
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isDark ? "bg-[#D4AF37]" : "bg-[#B88450]"
            }`}
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-500">
          {error}
        </div>
      )}

      {/* ==================== STEP 1 ==================== */}
      {step === 1 && (
        <div className="space-y-5">
          {isPaw ? (
            <>
              <div>
                <h1 className="font-display text-3xl font-semibold leading-tight">
                  Upload 1–3 photos of your pet
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed opacity-75">
                  Clear face &amp; fur markings help us preserve their exact eyes, ears, and coat pattern. Auto-deleted after 7 days.
                </p>
              </div>

              <label
                className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-5 py-9 text-center transition ${
                  isDark
                    ? "border-[#D4AF37]/35 bg-[#141222] hover:border-[#D4AF37]"
                    : "border-[#B88450]/40 bg-white hover:border-[#B88450]"
                }`}
              >
                <div
                  className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full ${
                    isDark
                      ? "bg-[#D4AF37]/15 text-[#E7C967]"
                      : "bg-[#F3ECE2] text-[#986535]"
                  }`}
                >
                  <Upload className="h-5 w-5" />
                </div>
                <span className="text-sm font-semibold">
                  Tap to choose from Camera Roll
                </span>
                <span className="mt-1 text-xs opacity-65">
                  JPG or PNG · Up to 3 photos ({photos.length}/3 added)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handlePhotoUpload(e.target.files)}
                />
              </label>

              {photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2.5">
                  {photos.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-square overflow-hidden rounded-2xl border border-black/10"
                    >
                      <img
                        src={src}
                        alt={`Uploaded pet ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        aria-label="Remove photo"
                        onClick={() =>
                          setPhotos((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handleUseSampleInput}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#B88450]/30 bg-[#F3ECE2]/70 px-4 py-2.5 text-xs font-medium text-[#7C522B] transition hover:bg-[#EDE2D3]"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Try instantly with our Golden Retriever sample
              </button>
            </>
          ) : (
            <>
              <div>
                <h1 className="font-display text-3xl font-semibold leading-tight">
                  What is weighing on your mind tonight?
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed opacity-75">
                  Write freely—even messy 2 AM thoughts work. Your card symbol and reflection are woven from your words.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium opacity-85">
                  Your Question or Emotional Moment
                </label>
                <textarea
                  rows={4}
                  value={dilemma}
                  onChange={(e) => setDilemma(e.target.value)}
                  placeholder="e.g., I keep hesitating between a safe choice and a new path, and my mind won't quiet down..."
                  className={inputBase}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium opacity-85">
                  How does tonight feel?
                </label>
                <div className="flex flex-wrap gap-2">
                  {(brand.moods || []).map((m) => {
                    const active = mood === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMood(m)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? "border-[#D4AF37] bg-[#D4AF37] text-[#0A0912]"
                            : "border-[#D4AF37]/25 bg-[#141222] text-[#D8CFE8] hover:border-[#D4AF37]/60"
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleUseSampleInput}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#D4AF37]/25 bg-[#171426] px-4 py-2.5 text-xs font-medium text-[#E7C967] transition hover:bg-[#1F1B33]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Fill with a sample midnight reflection
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleNextFromStep1}
            className={`flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-semibold shadow-md transition active:scale-[0.98] ${
              isDark
                ? "bg-[#D4AF37] text-[#0A0912]"
                : "bg-[#2A221C] text-[#FAF7F2]"
            }`}
          >
            <span>Continue to Details</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ==================== STEP 2 ==================== */}
      {step === 2 && (
        <div className="space-y-5">
          <div>
            <h1 className="font-display text-3xl font-semibold leading-tight">
              {isPaw
                ? "Tell us who they truly were"
                : "Choose your deck aesthetic"}
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed opacity-75">
              {isPaw
                ? "Small everyday details make their letter feel unmistakably like them."
                : "Every artwork is generated fresh with zero text clutter, ready to frame or set as wallpaper."}
            </p>
          </div>

          {isPaw ? (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Pet&apos;s Name *
                  </label>
                  <input
                    type="text"
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    placeholder="e.g., Milo"
                    className={inputBase}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Breed / Species
                  </label>
                  <input
                    type="text"
                    value={speciesOrBreed}
                    onChange={(e) => setSpeciesOrBreed(e.target.value)}
                    placeholder="e.g., Golden Retriever"
                    className={inputBase}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Little Personality Quirks *
                </label>
                <textarea
                  rows={3}
                  value={personalityQuirks}
                  onChange={(e) => setPersonalityQuirks(e.target.value)}
                  placeholder="e.g., stealing warm socks, tapping the bowl at 5 PM sharp, resting his chin on my knee..."
                  className={inputBase}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Favorite Shared Memory (optional)
                </label>
                <textarea
                  rows={2}
                  value={favoriteMemory}
                  onChange={(e) => setFavoriteMemory(e.target.value)}
                  placeholder="e.g., naps by the sunlit living room window"
                  className={inputBase}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Your Name or Initials (optional)
                </label>
                <input
                  type="text"
                  value={seekerName}
                  onChange={(e) => setSeekerName(e.target.value)}
                  placeholder="e.g., Maya"
                  className={inputBase}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium">
                  Focus Area
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(brand.focusAreas || []).map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setFocusArea(area)}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                        focusArea === area
                          ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#E7C967]"
                          : "border-[#D4AF37]/20 bg-[#141222] text-[#C8BFD8]"
                      }`}
                    >
                      {area}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Art Style Picker */}
          <div>
            <label className="mb-2 block text-xs font-medium">
              Choose Visual Style
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {brand.artStyles.map((style) => {
                const selected = artStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setArtStyle(style.id)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      selected
                        ? isDark
                          ? "border-[#D4AF37] bg-[#1C1830] ring-1 ring-[#D4AF37]/60"
                          : "border-[#B88450] bg-white ring-1 ring-[#B88450]/50 shadow-sm"
                        : isDark
                        ? "border-white/10 bg-[#131120]"
                        : "border-[#B88450]/18 bg-white/70"
                    }`}
                  >
                    <div
                      className={`mb-2 h-8 w-full rounded-xl bg-gradient-to-r ${style.swatch}`}
                    />
                    <p className="text-xs font-semibold">{style.label}</p>
                    <p className="mt-0.5 text-[10.5px] leading-snug opacity-70">
                      {style.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`flex items-center justify-center gap-1 rounded-full border px-4 py-3.5 text-xs font-semibold ${
                isDark
                  ? "border-white/15 bg-white/5 text-[#E8E0F0]"
                  : "border-[#B88450]/30 bg-white text-[#5B4D42]"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={handleGeneratePreview}
              className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold shadow-md transition active:scale-[0.98] ${
                isDark
                  ? "bg-gradient-to-r from-[#D4AF37] to-[#E7C967] text-[#0A0912]"
                  : "bg-[#2A221C] text-[#FAF7F2]"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Generate Free Preview</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================== STEP 3: PREVIEW & PAYWALL ==================== */}
      {step === 3 && (
        <div className="space-y-5">
          {isGenerating || !previewOrder ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div
                className={`animate-gentle-pulse mb-5 flex h-16 w-16 items-center justify-center rounded-full border ${
                  isDark
                    ? "border-[#D4AF37]/40 bg-[#18152A] text-[#E7C967]"
                    : "border-[#B88450]/35 bg-white text-[#A76E38] shadow-md"
                }`}
              >
                <Loader2 className="h-7 w-7 animate-spin" />
              </div>
              <h2 className="font-display text-2xl font-semibold">
                {isPaw
                  ? `Painting ${petName || "your companion"} in warm light...`
                  : "Drawing your custom oracle card..."}
              </h2>
              <p className="mt-2 max-w-[280px] text-xs leading-relaxed opacity-75">
                {isPaw
                  ? "Preserving their exact markings and composing the opening lines of their letter."
                  : "Weaving your reflection into gilded Art Nouveau symbolism."}
              </p>
            </div>
          ) : (
            <>
              <div className="text-center">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10.5px] font-semibold tracking-wider uppercase ${
                    isDark
                      ? "bg-[#D4AF37]/15 text-[#E7C967]"
                      : "bg-[#EFE5D7] text-[#8D5D2E]"
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  Free Preview Ready
                </span>
                <h1 className="font-display mt-2 text-3xl font-semibold">
                  {previewOrder.cardTitle || brand.previewTitle}
                </h1>
              </div>

              {/* Watermarked Preview Artwork */}
              <div
                className={`relative overflow-hidden rounded-[26px] border shadow-xl ${
                  isDark
                    ? "border-[#D4AF37]/30 bg-[#141222]"
                    : "border-[#B88450]/25 bg-white"
                }`}
              >
                <img
                  src={previewOrder.previewImageUrl}
                  alt="Watermarked Preview"
                  className="aspect-square w-full object-cover"
                />
                <div className="flex items-center justify-between px-4 py-2.5 text-[11px]">
                  <span className="font-medium opacity-80">
                    Low-res watermarked preview
                  </span>
                  <span
                    className={`font-semibold ${
                      isDark ? "text-[#E7C967]" : "text-[#986535]"
                    }`}
                  >
                    Unlock for 3000px HD
                  </span>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setCheckoutError(null);
                    setStep(2);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    isDark
                      ? "border-white/15 bg-white/5 text-[#D8CFE8] hover:bg-white/10"
                      : "border-[#B88450]/30 bg-white/80 text-[#6E4D2C] hover:bg-white"
                  }`}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Edit details or try another style</span>
                </button>
              </div>

              {/* Teaser Letter / Reading with Frosted Lock */}
              <div
                className={`relative overflow-hidden rounded-3xl border p-5 ${
                  isDark
                    ? "border-[#D4AF37]/20 bg-[#141222]"
                    : "border-[#B88450]/20 bg-white shadow-sm"
                }`}
              >
                <p
                  className={`mb-2 text-[10.5px] font-semibold tracking-[0.16em] uppercase ${
                    isDark ? "text-[#D4AF37]" : "text-[#A76E38]"
                  }`}
                >
                  {brand.letterHeading}
                </p>
                <p className="font-display text-[19px] leading-relaxed">
                  &ldquo;{previewOrder.previewExcerpt}&rdquo;
                </p>

                {/* Blurred Teaser Lines */}
                <div className="relative mt-3 select-none">
                  <p className="text-sm leading-relaxed opacity-45 blur-[5px]">
                    {isPaw
                      ? "There is so much more waiting for you inside this letter—every quiet memory, every warm afternoon we shared, and a gentle reminder written just for your heart tonight."
                      : "Beneath the surface noise, your card reveals the unspoken mirror, the quiet shift waiting to steady your mind, and one grounded step to carry into tomorrow."}
                  </p>
                  <div
                    className={`absolute inset-0 flex flex-col items-center justify-center rounded-2xl backdrop-blur-[2px] ${
                      isDark
                        ? "bg-gradient-to-b from-transparent via-[#141222]/80 to-[#141222]"
                        : "bg-gradient-to-b from-transparent via-white/80 to-white"
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-sm ${
                        isDark
                          ? "bg-[#D4AF37]/20 text-[#E7C967] ring-1 ring-[#D4AF37]/40"
                          : "bg-[#2A221C] text-[#FAF7F2]"
                      }`}
                    >
                      <Lock className="h-3 w-3" />
                      +{previewOrder.lockedParagraphCount} more paragraphs locked
                    </span>
                  </div>
                </div>
              </div>

              {/* Paywall Package Selection */}
              <div className="space-y-3 pt-1">
                <div className="space-y-2">
                  <h2 className="font-display text-2xl font-semibold">
                    Unlock your full keepsake vault
                  </h2>

                  {/* Social Proof + Calm Session Reservation Strip */}
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-[11px] ${
                      isDark
                        ? "border-[#D4AF37]/25 bg-[#171428]"
                        : "border-[#B88450]/25 bg-[#F6EFE5]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      <span>
                        Watermark-free 3000×3000px HD · 7-day private vault
                      </span>
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                        isDark ? "text-[#E7C967]" : "text-[#986535]"
                      }`}
                    >
                      <Clock className="h-3 w-3" />
                      Launch rate reserved {formattedTimer}
                    </span>
                  </div>
                </div>

                {brand.tiers.map((tier) => {
                  const selected = selectedTierId === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedTierId(tier.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        selected
                          ? isDark
                            ? "border-[#D4AF37] bg-[#1C1830] ring-2 ring-[#D4AF37]/40"
                            : "border-[#B88450] bg-white ring-2 ring-[#B88450]/35 shadow-md"
                          : isDark
                          ? "border-white/10 bg-[#131120] opacity-80"
                          : "border-[#B88450]/20 bg-white/70 opacity-85"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                            {tier.badge && (
                              <span
                                className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                                  isDark
                                    ? "bg-[#D4AF37] text-[#0A0912]"
                                    : "bg-[#B88450] text-white"
                                }`}
                              >
                                {tier.badge}
                              </span>
                            )}
                            {tier.savingsBadge && (
                              <span
                                className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  isDark
                                    ? "bg-emerald-400/15 text-emerald-300"
                                    : "bg-emerald-700/10 text-emerald-800"
                                }`}
                              >
                                {tier.savingsBadge}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-semibold">{tier.name}</p>
                          <p className="text-[11px] opacity-70">{tier.sublabel}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          {tier.originalPriceDisplay && (
                            <p className="font-price text-xs line-through opacity-45">
                              {tier.originalPriceDisplay}
                            </p>
                          )}
                          <span className="font-price text-2xl font-bold">
                            {tier.priceDisplay}
                          </span>
                          {tier.billingCycle === "monthly" && (
                            <span className="text-[11px] opacity-70">/mo</span>
                          )}
                        </div>
                      </div>

                      <ul className="mt-3 space-y-1">
                        {tier.features.slice(0, 4).map((f) => (
                          <li key={f} className="flex items-center gap-1.5 text-[11.5px]">
                            <Check
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isDark ? "text-[#E7C967]" : "text-[#A76E38]"
                              }`}
                            />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}

                {/* Backup Email Capture (Optional — can also be entered at Checkout) */}
                <div className="pt-1">
                  <label className="mb-1.5 flex items-center justify-between text-xs font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 opacity-75" />
                      Email for HD backup link
                    </span>
                    <span className="text-[10.5px] opacity-60">Optional</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (checkoutError) setCheckoutError(null);
                    }}
                    placeholder="you@example.com (optional)"
                    className={inputBase}
                  />
                </div>

                {checkoutError && (
                  <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500">
                    {checkoutError}
                  </div>
                )}

                {/* Express Checkout Button */}
                <button
                  type="button"
                  disabled={isCheckingOut}
                  onClick={handleUnlockCheckout}
                  className={`flex w-full items-center justify-center gap-2 rounded-full py-4 text-[15px] font-semibold shadow-lg transition active:scale-[0.98] disabled:opacity-60 ${
                    isDark
                      ? "bg-gradient-to-r from-[#D4AF37] via-[#E8CC70] to-[#C89F2B] text-[#0A0912]"
                      : "bg-[#2A221C] text-[#FAF7F2]"
                  }`}
                >
                  {isCheckingOut ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Opening Secure Checkout...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      <span>
                        Unlock Instantly ·{" "}
                        {
                          brand.tiers.find((t) => t.id === selectedTierId)
                            ?.priceDisplay
                        }
                      </span>
                    </>
                  )}
                </button>

                <div className="space-y-1 text-center text-[11px] opacity-75">
                  <p className="flex items-center justify-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Secure Checkout via Creem · Cards, Apple Pay &amp; Google Pay
                  </p>
                  <p className="text-[10.5px] opacity-85">
                    Instant HD unlock · Backup email included · 7-day private auto-delete
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
