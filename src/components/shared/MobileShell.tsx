import Link from "next/link";
import { ArrowLeft, Heart, Sparkles } from "lucide-react";
import { getBrandConfig } from "@/config/brands";
import type { BrandId } from "@/types/order";
import { ComplianceFooter } from "@/components/shared/ComplianceFooter";
import { DemoModeBadge } from "@/components/shared/CleanModeContext";

interface MobileShellProps {
  brand: BrandId;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
  hideFooter?: boolean;
  hideCreateCta?: boolean;
  hasStickyBar?: boolean;
}

export function MobileShell({
  brand,
  backHref,
  backLabel,
  children,
  hideFooter = false,
  hideCreateCta = false,
  hasStickyBar = false,
}: MobileShellProps) {
  const cfg = getBrandConfig(brand);
  const isDark = cfg.theme === "dark";
  const isMock = process.env.NEXT_PUBLIC_APP_MODE !== "live";

  return (
    <div
      data-brand={brand}
      className={`min-h-dvh w-full ${
        isDark ? "ambient-auradeck" : "ambient-pawbridge"
      } sm:py-6`}
    >
      <div
        className={`relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden sm:min-h-[860px] sm:rounded-[32px] sm:border sm:shadow-2xl ${
          isDark
            ? "bg-[#0A0912] text-[#F5EDD9] sm:border-[#D4AF37]/20 sm:shadow-black/70"
            : "bg-[#FAF7F2] text-[#2A221C] sm:border-[#B88450]/20 sm:shadow-[#6E4B28]/15"
        }`}
      >
        {/* Top Mobile Bar */}
        <header
          className={`sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 backdrop-blur-md ${
            isDark
              ? "border-[#D4AF37]/15 bg-[#0A0912]/85"
              : "border-[#B88450]/15 bg-[#FAF7F2]/88"
          }`}
        >
          {backHref ? (
            <Link
              href={backHref}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                isDark
                  ? "text-[#D4AF37] hover:bg-white/5"
                  : "text-[#7A5430] hover:bg-black/5"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {backLabel || "Back"}
            </Link>
          ) : (
            <Link
              href={`/${brand}`}
              className="inline-flex items-center gap-2 font-display text-xl font-semibold tracking-tight"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full ${
                  isDark
                    ? "bg-[#D4AF37]/15 text-[#D4AF37] ring-1 ring-[#D4AF37]/40"
                    : "bg-[#B88450]/15 text-[#986535] ring-1 ring-[#B88450]/30"
                }`}
              >
                {brand === "pawbridge" ? (
                  <Heart className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
              </span>
              <span>{cfg.name}</span>
            </Link>
          )}

          <div className="flex items-center gap-2">
            <DemoModeBadge isMock={isMock} isDark={isDark} />
            {!hideCreateCta && (
              <Link
                href={`/${brand}/create`}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  isDark
                    ? "bg-[#D4AF37] text-[#0A0912] hover:bg-[#E7C967]"
                    : "bg-[#2A221C] text-[#FAF7F2] hover:bg-[#3F342C]"
                }`}
              >
                Create
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1">{children}</main>

        {!hideFooter && (
          <ComplianceFooter brand={brand} extraBottomSpace={hasStickyBar} />
        )}
      </div>
    </div>
  );
}
