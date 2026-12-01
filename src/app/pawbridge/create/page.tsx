import type { Metadata } from "next";
import { BRAND_CONFIGS } from "@/config/brands";
import { MobileShell } from "@/components/shared/MobileShell";
import { CreationWizard } from "@/components/wizard/CreationWizard";

export const metadata: Metadata = {
  title: "Create Your PawBridge Keepsake",
  description: "Upload 1–3 photos to generate your free watermarked preview.",
};

export default async function PawBridgeCreatePage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const { tier } = await searchParams;
  return (
    <MobileShell
      brand="pawbridge"
      backHref="/pawbridge"
      backLabel="PawBridge"
      hideCreateCta
    >
      <CreationWizard brand={BRAND_CONFIGS.pawbridge} initialTierId={tier} />
    </MobileShell>
  );
}
