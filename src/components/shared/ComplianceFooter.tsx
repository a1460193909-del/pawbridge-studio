import Link from "next/link";
import { ShieldCheck, Sparkles, Clock, Mail } from "lucide-react";
import {
  COMPLIANCE_DISCLAIMER,
  SUPPORT_EMAIL,
  getBrandConfig,
} from "@/config/brands";
import type { BrandId } from "@/types/order";
import { SwitchTrackLink } from "@/components/shared/CleanModeContext";

export function ComplianceFooter({
  brand,
  extraBottomSpace = false,
}: {
  brand: BrandId;
  extraBottomSpace?: boolean;
}) {
  const cfg = getBrandConfig(brand);
  const isDark = cfg.theme === "dark";

  return (
    <footer
      className={`mt-6 border-t px-5 pt-7 text-xs leading-relaxed ${
        extraBottomSpace ? "pb-24" : "pb-10"
      } ${
        isDark
          ? "border-[#D4AF37]/15 bg-[#08070F] text-[#9E95B0]"
          : "border-[#B88450]/20 bg-[#F4EDE3] text-[#6E6258]"
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
            isDark
              ? "bg-[#1A172B] text-[#E7C967]"
              : "bg-white/90 text-[#8D5D2E] shadow-xs"
          }`}
        >
          <Clock className="h-3 w-3" />
          7-Day Auto-Delete Privacy
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
            isDark
              ? "bg-[#1A172B] text-[#D7CFE8]"
              : "bg-white/90 text-[#5D5249] shadow-xs"
          }`}
        >
          <ShieldCheck className="h-3 w-3" />
          Private Encrypted Vault
        </span>
      </div>

      <p className="mb-4 text-[11px] leading-5 opacity-90">
        {COMPLIANCE_DISCLAIMER}
      </p>

      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium">
        <Link
          href="/terms"
          className="underline decoration-dotted underline-offset-4 hover:opacity-100"
        >
          Terms of Service
        </Link>
        <Link
          href="/privacy"
          className="underline decoration-dotted underline-offset-4 hover:opacity-100"
        >
          Privacy Policy
        </Link>
        <Link
          href="/refund"
          className="underline decoration-dotted underline-offset-4 hover:opacity-100"
        >
          Refund Policy
        </Link>
        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="inline-flex items-center gap-1 underline decoration-dotted underline-offset-4 hover:opacity-100"
        >
          <Mail className="h-3 w-3" />
          <span>Support: {SUPPORT_EMAIL}</span>
        </a>
      </div>

      <div className="flex items-center justify-between border-t border-current/10 pt-3 text-[11px] opacity-75">
        <span className="inline-flex items-center gap-1 font-medium">
          <Sparkles className="h-3 w-3" />
          {cfg.name}
        </span>
        <SwitchTrackLink />
      </div>
    </footer>
  );
}
