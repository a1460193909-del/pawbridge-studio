"use client";

import { useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel: string;
  afterLabel: string;
  theme: "light" | "dark";
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel,
  afterLabel,
  theme,
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState(52);
  const [dragging, setDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Subtle 3-second TikTok-style peek animation on first load until the user touches it
  useEffect(() => {
    if (hasInteracted) return;
    let frame = 0;
    let rafId = 0;
    const animate = () => {
      frame += 1;
      const wave = 50 + Math.sin(frame * 0.032) * 28;
      setPosition(wave);
      if (frame < 210 && !hasInteracted) {
        rafId = requestAnimationFrame(animate);
      } else {
        setPosition(48);
      }
    };
    const timer = setTimeout(() => {
      rafId = requestAnimationFrame(animate);
    }, 500);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(rafId);
    };
  }, [hasInteracted]);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setHasInteracted(true);
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const isDark = theme === "dark";

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      role="slider"
      aria-label="Compare before and after artwork"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      tabIndex={0}
      onKeyDown={(e) => {
        setHasInteracted(true);
        if (e.key === "ArrowLeft") setPosition((p) => Math.max(4, p - 6));
        if (e.key === "ArrowRight") setPosition((p) => Math.min(96, p + 6));
      }}
      className={`group relative aspect-square w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-[26px] border shadow-xl ${
        isDark
          ? "border-[#D4AF37]/30 bg-[#141222] shadow-black/60"
          : "border-[#B88450]/25 bg-[#EFE6D9] shadow-[#7B522D]/15"
      }`}
    >
      {/* After Image (Full layer underneath) */}
      <img
        src={afterSrc}
        alt={afterLabel}
        draggable={false}
        className="h-full w-full object-cover"
      />

      {/* Before Image (Clipped to left percentage) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          draggable={false}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Labels */}
      <span className="pointer-events-none absolute top-3.5 left-3.5 z-20 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-md">
        {beforeLabel}
      </span>
      <span
        className={`pointer-events-none absolute top-3.5 right-3.5 z-20 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide backdrop-blur-md ${
          isDark
            ? "bg-[#D4AF37]/95 text-[#0A0912]"
            : "bg-[#FAF7F2]/95 text-[#2A221C]"
        }`}
      >
        {afterLabel}
      </span>

      {/* Divider Line & Handle */}
      <div
        className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white/95 shadow-[0_0_12px_rgba(0,0,0,0.45)]"
        style={{ left: `${position}%` }}
      >
        <div
          className={`absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform ${
            dragging ? "scale-110" : "scale-100"
          } ${
            isDark
              ? "bg-[#0A0912]/90 text-[#E7C967]"
              : "bg-[#2A221C]/90 text-[#FAF7F2]"
          }`}
        >
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>

      {/* Subtle Bottom Drag Hint */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
        <span className="rounded-full bg-black/45 px-3 py-1 text-[10px] font-medium tracking-wider text-white/90 uppercase backdrop-blur-sm">
          Drag to reveal transformation
        </span>
      </div>
    </div>
  );
}
