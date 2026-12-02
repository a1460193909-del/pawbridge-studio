import type { Metadata } from "next";
import { SUPPORT_EMAIL } from "@/config/brands";
import { LegalPageLayout } from "@/components/shared/LegalPageLayout";

export const metadata: Metadata = {
  title: "Refund Policy — PawBridge",
  description:
    "Refund policy and technical support guarantee for digital memorial keepsake packs on PawBridge.",
};

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      title="Refund Policy"
      lastUpdated="December 2, 2026"
      activeTab="refund"
    >
      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          1. Preview Free Before You Pay
        </h2>
        <p>
          PawBridge lets every customer generate and inspect a watermarked
          portrait preview and opening letter excerpt completely free before
          entering payment details, so you only unlock a paid pack if you love
          the direction of your preview.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          2. Digital On-Demand Goods &amp; Support Guarantee (14 Days)
        </h2>
        <p>
          Because unlocked high-resolution portraits are custom digital assets
          rendered on-demand immediately upon payment confirmation, completed
          and delivered digital packs are generally final. However, we want you
          to be genuinely cared for, and we issue prompt full refunds (or free
          re-generations if preferred) within <strong>14 days</strong> of
          purchase in any of the following cases:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            A technical error prevented your HD files or letter from generating
            or downloading cleanly.
          </li>
          <li>Accidental duplicate checkout or double charge.</li>
          <li>
            Noticeable visual defects in the unlocked portraits that cannot be
            resolved through a complimentary re-generation.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          3. How to Request a Refund
        </h2>
        <p>
          Please email{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-medium underline underline-offset-4"
          >
            {SUPPORT_EMAIL}
          </a>{" "}
          within 14 days of purchase with your order link/ID or checkout email.
          We respond promptly and process eligible refunds through{" "}
          <strong>Creem.io</strong> (our Merchant of Record), which also retains
          buyer protection discretion under Creem&apos;s Buyer Terms.
        </p>
      </section>
    </LegalPageLayout>
  );
}
