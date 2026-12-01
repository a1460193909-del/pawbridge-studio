import type { Metadata } from "next";
import { BRAND_CONFIGS } from "@/config/brands";
import { MobileShell } from "@/components/shared/MobileShell";
import { BrandLanding } from "@/components/landing/BrandLanding";

export const metadata: Metadata = {
  title: "AuraDeck — Custom Art Nouveau Oracle Cards & Reflection",
  description: BRAND_CONFIGS.auradeck.heroSubtitle,
};

export default function AuraDeckPage() {
  return (
    <MobileShell brand="auradeck" hasStickyBar>
      <BrandLanding brand={BRAND_CONFIGS.auradeck} />
    </MobileShell>
  );
}
