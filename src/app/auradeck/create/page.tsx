import type { Metadata } from "next";
import { BRAND_CONFIGS } from "@/config/brands";
import { MobileShell } from "@/components/shared/MobileShell";
import { CreationWizard } from "@/components/wizard/CreationWizard";

export const metadata: Metadata = {
  title: "Draw Your AuraDeck Oracle Card",
  description: "Generate your bespoke Art Nouveau oracle card preview free.",
};

export default async function AuraDeckCreatePage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const { tier } = await searchParams;
  return (
    <MobileShell
      brand="auradeck"
      backHref="/auradeck"
      backLabel="AuraDeck"
      hideCreateCta
    >
      <CreationWizard brand={BRAND_CONFIGS.auradeck} initialTierId={tier} />
    </MobileShell>
  );
}
