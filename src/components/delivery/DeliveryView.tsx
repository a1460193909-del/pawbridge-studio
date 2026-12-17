"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Clock,
  Copy,
  Download,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  X,
} from "lucide-react";
import type { BrandConfig } from "@/config/brands";
import type { GeneratedAsset, PublicOrderDTO } from "@/types/order";
import { StoryPosterGenerator } from "@/components/delivery/StoryPosterGenerator";

interface DeliveryViewProps {
  initialOrder: PublicOrderDTO;
  brand: BrandConfig;
  expectUnlock?: boolean;
}

export function DeliveryView({
  initialOrder,
  brand,
  expectUnlock = false,
}: DeliveryViewProps) {
  const [order, setOrder] = useState<PublicOrderDTO>(initialOrder);
  const [waitingForWebhook, setWaitingForWebhook] = useState(
    expectUnlock && !initialOrder.isUnlocked
  );
  const [selectedAsset, setSelectedAsset] = useState<GeneratedAsset | null>(null);
  const [posterAsset, setPosterAsset] = useState<GeneratedAsset | null>(
    initialOrder.hdAssets[0] ?? null
  );
  const [copied, setCopied] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const isDark = brand.theme === "dark";

  // Poll automatically while webhook confirmation or HD rendering is in progress
  useEffect(() => {
    const shouldPoll =
      order.status === "generating" ||
      order.status === "paid" ||
      (waitingForWebhook && !order.isUnlocked);
    if (!shouldPoll) return;

    let attempts = 0;
    const interval = setInterval(async () => {
      attempts += 1;
      try {
        const res = await fetch(`/api/orders/${order.id}`, { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { order?: PublicOrderDTO };
        if (json.order) {
          setOrder(json.order);
          if (json.order.isUnlocked) {
            setWaitingForWebhook(false);
          }
          if (json.order.hdAssets[0]) {
            setPosterAsset((prev) => prev ?? json.order!.hdAssets[0]);
          }
        }
      } catch {
        // retry on next tick
      }
      if (waitingForWebhook && !order.isUnlocked && attempts >= 15) {
        setWaitingForWebhook(false);
      }
    }, 2200);
    return () => clearInterval(interval);
  }, [order.id, order.status, order.isUnlocked, waitingForWebhook]);

  const handleCopyText = async () => {
    if (!order.fullText) return;
    try {
      await navigator.clipboard.writeText(order.fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSaveAsset = async (asset: GeneratedAsset) => {
    setSavingId(asset.id);
    try {
      const response = await fetch(asset.url);
      const blob = await response.blob();
      const filename = `${brand.id}-${asset.id}.jpg`;
      const file = new File([blob], filename, { type: blob.type || "image/jpeg" });

      if (
        typeof navigator !== "undefined" &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({ files: [file], title: asset.title });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      }
    } finally {
      setSavingId(null);
    }
  };

  // Briefly waiting for payment webhook after returning from checkout
  if (waitingForWebhook && !order.isUnlocked) {
    return (
      <div className="flex flex-col items-center justify-center px-5 py-24 text-center">
        <div
          className={`mb-5 flex h-16 w-16 items-center justify-center rounded-full border ${
            isDark
              ? "border-[#D4AF37]/40 bg-[#171426] text-[#E7C967]"
              : "border-[#B88450]/35 bg-white text-[#A76E38]"
          }`}
        >
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="font-display text-3xl font-semibold">
          Confirming your payment...
        </h1>
        <p className="mt-2 max-w-[290px] text-xs leading-relaxed opacity-75">
          Thank you! We are verifying your checkout receipt and unlocking your private HD vault now.
        </p>
      </div>
    );
  }

  // Unpaid safeguard view
  if (!order.isUnlocked) {
    return (
      <div className="px-5 py-12 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-500">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="font-display text-3xl font-semibold">
          This keepsake vault is still locked
        </h1>
        <p className="mt-2 text-xs leading-relaxed opacity-75">
          Complete your checkout to unlock all watermark-free 3000×3000px HD artworks and your complete message.
        </p>
        <Link
          href={`/${brand.id}/create`}
          className={`mt-6 inline-flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold ${
            isDark
              ? "bg-[#D4AF37] text-[#0A0912]"
              : "bg-[#2A221C] text-[#FAF7F2]"
          }`}
        >
          Return to Creation Studio
        </Link>
      </div>
    );
  }

  // Generating state
  if (order.status === "generating" || order.status === "paid") {
    return (
      <div className="flex flex-col items-center justify-center px-5 py-24 text-center">
        <div
          className={`mb-5 flex h-16 w-16 items-center justify-center rounded-full border ${
            isDark
              ? "border-[#D4AF37]/40 bg-[#171426] text-[#E7C967]"
              : "border-[#B88450]/35 bg-white text-[#A76E38]"
          }`}
        >
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="font-display text-3xl font-semibold">
          Preparing your HD vault...
        </h1>
        <p className="mt-2 max-w-[290px] text-xs leading-relaxed opacity-75">
          Payment confirmed! We are rendering your watermark-free 3000×3000px artworks and sending your email backup.
        </p>
      </div>
    );
  }

  const paragraphs = (order.fullText || "")
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const activePoster = posterAsset || order.hdAssets[0];

  return (
    <div className="space-y-6 px-5 pt-6 pb-12">
      {/* Unlocked Celebration Header */}
      <div className="text-center">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-semibold tracking-wider uppercase ${
            isDark
              ? "bg-[#D4AF37]/15 text-[#E7C967]"
              : "bg-emerald-700/10 text-emerald-800"
          }`}
        >
          <Sparkles className="h-3 w-3" />
          Unlocked · Watermark-Free HD Vault
        </span>
        <h1 className="font-display mt-2.5 text-3xl font-semibold leading-tight">
          {order.inputSummary.title}
        </h1>
        <p className="mt-1 text-xs opacity-70">
          {order.hdAssets.length} HD 3000×3000px Artworks · Complete Keepsake Message
        </p>
      </div>

      {/* Email Backup & 7-Day Privacy Strip */}
      <div
        className={`flex flex-col gap-1.5 rounded-2xl border px-4 py-3 text-[11.5px] ${
          isDark
            ? "border-[#D4AF37]/20 bg-[#141222]"
            : "border-[#B88450]/20 bg-white"
        }`}
      >
        {order.customerEmail && (
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 shrink-0 opacity-75" />
            <span>
              Backup link sent to{" "}
              <strong className="font-semibold">{order.customerEmail}</strong>
            </span>
          </div>
        )}
        <div className="flex items-center gap-2 opacity-75">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>
            Private vault auto-deletes on{" "}
            {new Date(order.expiresAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
            . Save your favorites to your phone.
          </span>
        </div>
      </div>

      {/* Full Unlocked Letter / Deep Oracle Reading */}
      <section
        className={`rounded-3xl border p-5 shadow-sm ${
          isDark
            ? "border-[#D4AF37]/25 bg-[#141222]"
            : "border-[#B88450]/25 bg-white"
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <p
            className={`text-[10.5px] font-semibold tracking-[0.18em] uppercase ${
              isDark ? "text-[#D4AF37]" : "text-[#A76E38]"
            }`}
          >
            {brand.letterHeading}
          </p>
          <button
            type="button"
            onClick={handleCopyText}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              isDark
                ? "bg-white/5 text-[#E7C967] hover:bg-white/10"
                : "bg-[#F3ECE2] text-[#7D532C] hover:bg-[#EAE0D2]"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        </div>

        <div className="space-y-3.5 text-[14.5px] leading-relaxed">
          {paragraphs.map((para, i) => {
            const lines = para.split("\n");
            const isSectionHeading =
              lines.length > 1 && lines[0] === lines[0].toUpperCase();
            if (isSectionHeading) {
              return (
                <div key={i} className="space-y-1 pt-1">
                  <p
                    className={`text-[11px] font-bold tracking-[0.16em] uppercase ${
                      isDark ? "text-[#E7C967]" : "text-[#A76E38]"
                    }`}
                  >
                    {lines[0]}
                  </p>
                  <p className="opacity-92">{lines.slice(1).join("\n")}</p>
                </div>
              );
            }
            return (
              <p
                key={i}
                className={`whitespace-pre-line ${
                  i === 0 ? "font-display text-[19px] leading-snug" : "opacity-92"
                }`}
              >
                {para}
              </p>
            );
          })}
        </div>
      </section>

      {/* HD Artwork Gallery */}
      <section className="space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <p
              className={`text-[11px] font-semibold tracking-[0.16em] uppercase ${
                isDark ? "text-[#D4AF37]" : "text-[#A76E38]"
              }`}
            >
              HD Collection ({order.hdAssets.length})
            </p>
            <h2 className="font-display text-2xl font-semibold">
              Tap any {brand.id === "pawbridge" ? "portrait" : "card"} to view or save
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {order.hdAssets.map((asset) => {
            const isPosterChoice = activePoster?.id === asset.id;
            return (
              <div
                key={asset.id}
                className={`overflow-hidden rounded-2xl border transition ${
                  isPosterChoice
                    ? isDark
                      ? "border-[#D4AF37] bg-[#171428]"
                      : "border-[#B88450] bg-white shadow-sm"
                    : isDark
                    ? "border-white/10 bg-[#141222]"
                    : "border-[#B88450]/20 bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAsset(asset);
                    setPosterAsset(asset);
                  }}
                  className="block aspect-square w-full overflow-hidden"
                >
                  <img
                    src={asset.url}
                    alt={asset.title}
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                </button>
                <div className="p-2.5">
                  <p className="truncate text-[11.5px] font-semibold">
                    {asset.sceneLabel}
                  </p>
                  <button
                    type="button"
                    disabled={savingId === asset.id}
                    onClick={() => handleSaveAsset(asset)}
                    className={`mt-2 flex w-full items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                      isDark
                        ? "bg-[#D4AF37]/15 text-[#E7C967] hover:bg-[#D4AF37]/25"
                        : "bg-[#F3ECE2] text-[#6E4927] hover:bg-[#E9DEC9]"
                    }`}
                  >
                    {savingId === asset.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Download className="h-3 w-3" />
                    )}
                    <span>Save HD</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* One-Click Instagram Story Poster Generator */}
      {activePoster && (
        <StoryPosterGenerator
          brand={brand}
          artworkUrl={activePoster.url}
          title={order.inputSummary.title}
          quoteExcerpt={order.previewExcerpt}
          orderId={order.id}
        />
      )}

      {/* Create Another Link */}
      <div className="pt-2 text-center">
        <Link
          href={`/${brand.id}/create`}
          className="text-xs font-medium underline decoration-dotted underline-offset-4 opacity-75 hover:opacity-100"
        >
          Create another {brand.name} keepsake →
        </Link>
      </div>

      {/* Lightbox Modal */}
      {selectedAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setSelectedAsset(null)}
        >
          <div
            className="relative w-full max-w-[390px] overflow-hidden rounded-3xl bg-[#141222] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setSelectedAsset(null)}
              className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={selectedAsset.url}
              alt={selectedAsset.title}
              className="aspect-square w-full object-cover"
            />
            <div className="flex items-center justify-between p-4 text-white">
              <div>
                <p className="text-xs font-semibold text-white">{selectedAsset.title}</p>
                <p className="text-[11px] text-white/75">
                  {selectedAsset.width}×{selectedAsset.height}px · Watermark-Free
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSaveAsset(selectedAsset)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#0A0912]"
              >
                <Download className="h-3.5 w-3.5" />
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
