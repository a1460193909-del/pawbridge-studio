"use client";

import { useState } from "react";
import { Download, Loader2, Share2, Sparkles } from "lucide-react";
import type { BrandConfig } from "@/config/brands";
import { trackClientFunnelEvent } from "@/lib/analytics/client";

interface StoryPosterGeneratorProps {
  brand: BrandConfig;
  artworkUrl: string;
  title: string;
  quoteExcerpt: string;
  orderId?: string;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function StoryPosterGenerator({
  brand,
  artworkUrl,
  title,
  quoteExcerpt,
  orderId,
}: StoryPosterGeneratorProps) {
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const isDark = brand.theme === "dark";

  const handleGeneratePoster = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const width = 1080;
      const height = 1920;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      // Background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      if (isDark) {
        bgGrad.addColorStop(0, "#0D0B18");
        bgGrad.addColorStop(0.5, "#17132A");
        bgGrad.addColorStop(1, "#090810");
      } else {
        bgGrad.addColorStop(0, "#FBF7F0");
        bgGrad.addColorStop(0.55, "#F3E8D8");
        bgGrad.addColorStop(1, "#EADBC7");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Decorative outer frame
      ctx.strokeStyle = isDark ? "rgba(212,175,55,0.45)" : "rgba(184,132,80,0.4)";
      ctx.lineWidth = 3;
      ctx.strokeRect(48, 48, width - 96, height - 96);

      // Brand Header
      ctx.fillStyle = isDark ? "#E7C967" : "#986535";
      ctx.font = "600 28px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(brand.name.toUpperCase(), width / 2, 138);

      ctx.fillStyle = isDark ? "#F5EDD9" : "#2A221C";
      ctx.font = "600 58px Georgia, serif";
      ctx.fillText(title.slice(0, 34), width / 2, 218);

      // Load Artwork Image
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = "anonymous";
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Could not load artwork"));
        el.src = artworkUrl;
      });

      const artSize = 860;
      const artX = (width - artSize) / 2;
      const artY = 285;

      // Soft shadow & rounded clip for artwork
      ctx.save();
      ctx.shadowColor = isDark ? "rgba(0,0,0,0.65)" : "rgba(105,70,35,0.22)";
      ctx.shadowBlur = 42;
      ctx.shadowOffsetY = 22;
      ctx.fillStyle = isDark ? "#141222" : "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(artX, artY, artSize, artSize, 42);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(artX, artY, artSize, artSize, 42);
      ctx.clip();
      ctx.drawImage(img, artX, artY, artSize, artSize);
      ctx.restore();

      // Quote Excerpt
      ctx.fillStyle = isDark ? "#F5EDD9" : "#2E251F";
      ctx.font = "italic 40px Georgia, serif";
      const lines = wrapLines(ctx, `“${quoteExcerpt}”`, 860, 5);
      let textY = 1270;
      for (const line of lines) {
        ctx.fillText(line, width / 2, textY);
        textY += 58;
      }

      // Footer Brand Signature
      ctx.fillStyle = isDark ? "rgba(231,201,103,0.8)" : "rgba(141,93,46,0.85)";
      ctx.font = "500 26px sans-serif";
      ctx.fillText(
        `${brand.posterCaptionPrefix} · Created with ${brand.name}`,
        width / 2,
        height - 110
      );

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png", 0.96)
      );
      if (!blob) throw new Error("Poster export failed");

      const filename = `${brand.id}-story-poster.png`;
      const file = new File([blob], filename, { type: "image/png" });

      if (
        typeof navigator !== "undefined" &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: `${brand.name} Keepsake Poster`,
        });
        setStatusMsg("Story poster shared!");
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        setStatusMsg("1080×1920 IG Story poster saved to device!");
      }
      trackClientFunnelEvent({
        brand: brand.id,
        event: "poster_exported",
        orderId,
      });
    } catch (err) {
      setStatusMsg(
        err instanceof Error ? err.message : "Unable to export Story poster."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`rounded-3xl border p-4 ${
        isDark
          ? "border-[#D4AF37]/25 bg-gradient-to-br from-[#1B1730] to-[#121020]"
          : "border-[#B88450]/25 bg-gradient-to-br from-white to-[#F6EFE5]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p
            className={`inline-flex items-center gap-1 text-[10.5px] font-semibold tracking-wider uppercase ${
              isDark ? "text-[#E7C967]" : "text-[#986535]"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            Instagram Story &amp; TikTok Ready
          </p>
          <h3 className="font-display mt-1 text-xl font-semibold">
            1-Tap 1080×1920 Share Poster
          </h3>
          <p className="mt-0.5 text-xs opacity-75">
            Combines your favorite HD {brand.id === "pawbridge" ? "portrait" : "oracle card"} with a curated quote snippet in vertical Story format.
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={handleGeneratePoster}
        className={`mt-3.5 flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-semibold transition active:scale-[0.98] disabled:opacity-60 ${
          isDark
            ? "bg-[#D4AF37] text-[#0A0912]"
            : "bg-[#2A221C] text-[#FAF7F2]"
        }`}
      >
        {busy ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Rendering 1080×1920 Poster...</span>
          </>
        ) : (
          <>
            <Share2 className="h-3.5 w-3.5" />
            <span>Generate &amp; Save Story Poster</span>
            <Download className="h-3.5 w-3.5" />
          </>
        )}
      </button>

      {statusMsg && (
        <p className="mt-2 text-center text-[11px] font-medium opacity-80">
          {statusMsg}
        </p>
      )}
    </div>
  );
}
