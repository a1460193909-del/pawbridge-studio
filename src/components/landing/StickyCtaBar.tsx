"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface StickyCtaBarProps {
  href: string;
  label: string;
  isDark: boolean;
  targetId?: string;
}

export function StickyCtaBar({
  href,
  label,
  isDark,
  targetId = "hero-primary-cta",
}: StickyCtaBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky CTA only after hero CTA has scrolled above the viewport
        setVisible(!entry.isIntersecting && entry.boundingClientRect.bottom < 80);
      },
      { threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  return (
    <div
      className={`fixed right-0 bottom-0 left-0 z-40 mx-auto max-w-[430px] border-t px-4 py-3 backdrop-blur-lg transition-all duration-300 ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-full opacity-0"
      } ${
        isDark
          ? "border-[#D4AF37]/20 bg-[#0A0912]/92"
          : "border-[#B88450]/20 bg-[#FAF7F2]/94"
      }`}
    >
      <Link
        href={href}
        className={`flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold shadow-md transition active:scale-[0.98] ${
          isDark
            ? "bg-gradient-to-r from-[#D4AF37] via-[#E8CC70] to-[#C89F2B] text-[#0A0912]"
            : "bg-[#2A221C] text-[#FAF7F2]"
        }`}
      >
        <span>{label}</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
