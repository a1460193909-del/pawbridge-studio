import type { Metadata } from "next";
import { BRAND_CONFIGS } from "@/config/brands";
import { MobileShell } from "@/components/shared/MobileShell";
import { BrandLanding } from "@/components/landing/BrandLanding";

export const metadata: Metadata = {
  title: "PawBridge — Rainbow Bridge Pet Portraits & Letters",
  description: BRAND_CONFIGS.pawbridge.heroSubtitle,
};

export default function PawBridgePage() {
  return (
    <MobileShell brand="pawbridge" hasStickyBar>
      <BrandLanding brand={BRAND_CONFIGS.pawbridge} />
    </MobileShell>
  );
}
