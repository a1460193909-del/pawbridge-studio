import type { Metadata } from "next";
import { SUPPORT_EMAIL } from "@/config/brands";
import { LegalPageLayout } from "@/components/shared/LegalPageLayout";

export const metadata: Metadata = {
  title: "Privacy Policy — PawBridge",
  description:
    "How PawBridge handles uploaded pet photos, keepsake prompts, private vaults, and automatic 7-day data deletion.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      lastUpdated="December 2, 2026"
      activeTab="privacy"
    >
      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          1. Information You Provide
        </h2>
        <p>
          When you create a keepsake preview or order on PawBridge (
          <strong>pawbridgeart.com</strong>), we process only the information
          needed to generate and deliver your artwork:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Uploaded reference pet photos (1–3 images).</li>
          <li>
            Your pet&apos;s name, breed/species, personality quirks, memory
            notes, and chosen art style.
          </li>
          <li>
            Optional delivery email address (used solely to send your private
            order vault link and payment confirmation).
          </li>
          <li>
            Minimal anonymous funnel telemetry (landing views, creation flow
            events, and referral tags) without selling personal profiles.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          2. Private Use Only — No Public Gallery &amp; No Model Training
        </h2>
        <p>
          Your uploaded photos and generated keepsakes are strictly private to
          your unique order vault link. We never publish user-submitted pet
          photos or generated portraits to public galleries, and we do not use
          your personal photos or memories to train AI foundation models.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          3. Automatic 7-Day Deletion
        </h2>
        <p>
          Every order record, uploaded reference photo, and generated HD asset
          expires automatically after <strong>7 days</strong> and is purged by
          our scheduled cleanup job. You may also request immediate manual
          deletion at any time before the 7-day window closes.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          4. Service Providers
        </h2>
        <p>
          To operate PawBridge securely, we rely on trusted infrastructure
          partners strictly for order fulfillment: hosting and edge routing
          (Vercel), encrypted database &amp; storage (Supabase), AI artwork &amp;
          copy generation APIs (Fal.ai / LLM providers), Merchant-of-Record
          payment processing (Creem.io), and transactional delivery email
          (Resend). Payment card numbers are handled exclusively by our payment
          processor and never stored on PawBridge servers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          5. Contact &amp; Deletion Requests
        </h2>
        <p>
          To request early deletion of your order or ask privacy questions,
          email{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-medium underline underline-offset-4"
          >
            {SUPPORT_EMAIL}
          </a>{" "}
          with your order ID or delivery email.
        </p>
      </section>
    </LegalPageLayout>
  );
}
