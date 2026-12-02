import type { Metadata } from "next";
import Link from "next/link";
import { COMPLIANCE_DISCLAIMER, SUPPORT_EMAIL } from "@/config/brands";
import { LegalPageLayout } from "@/components/shared/LegalPageLayout";

export const metadata: Metadata = {
  title: "Terms of Service — PawBridge",
  description:
    "Terms of Service governing digital memorial keepsake packs created on PawBridge (pawbridgeart.com).",
};

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      title="Terms of Service"
      lastUpdated="December 2, 2026"
      activeTab="terms"
    >
      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          1. Overview of Service
        </h2>
        <p>
          PawBridge (<strong>pawbridgeart.com</strong>) provides an online
          digital art and keepsake creation studio where users upload pet photos
          and personal memory notes to generate custom AI memorial portraits, a
          personalized letter, and a shareable vertical keepsake poster.
        </p>
        <p>
          All purchases are <strong>one-time digital downloads</strong> (such
          as the Keepsake Trio at $14.99 USD and Complete Memory Pack at $19.99
          USD). No physical goods are shipped and no recurring subscription is
          started for PawBridge keepsake packs.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          2. Payments &amp; Merchant of Record
        </h2>
        <p>
          All checkout transactions, tax/VAT collection, and payment receipts
          are processed by our Merchant of Record, <strong>Creem.io</strong>{" "}
          (operated by Armitage Labs OÜ), or an alternative authorized payment
          processor presented at checkout. By completing a purchase, you also
          agree to the applicable buyer terms presented at checkout.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          3. Digital Delivery &amp; 7-Day Vault Retention
        </h2>
        <p>
          Before paying, you receive a free watermarked preview and opening
          excerpt. Once payment is confirmed, watermark-free 3000×3000px digital
          portraits, full text, and the vertical poster unlock immediately on
          your private order vault URL, and a backup delivery link is sent if an
          email address was provided. Files are retained for{" "}
          <strong>7 days</strong> and then automatically deleted for privacy.
          Please save your files locally within 7 days.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          4. User Content, Acceptable Use &amp; Content Safety
        </h2>
        <p>
          You represent that you own or have permission to upload the photos
          and text submitted to PawBridge. You retain rights to your uploaded
          photos, and we grant you a personal, non-commercial license to print,
          frame, share, and archive your unlocked digital keepsake assets.
        </p>
        <p>
          To keep PawBridge safe and compliant, you strictly agree{" "}
          <strong>not</strong> to upload, submit prompts for, or generate any
          content involving:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Sexual or NSFW generation:</strong> nudity, pornography,
            sexually explicit acts, adult/erotic depictions, or suggestive NSFW
            imagery of any kind.
          </li>
          <li>
            <strong>Illegal, hateful, or abusive content:</strong> child
            exploitation or abuse, non-consensual imagery, extreme violence or
            gore, hate speech, harassment, or self-harm promotion.
          </li>
          <li>
            <strong>Abuse of platform controls:</strong> infringing third-party
            rights, impersonation, or attempting to bypass content moderation,
            watermarking, or access controls.
          </li>
        </ul>
        <p>
          Every text prompt and upload-driven image generation request is
          automatically screened by our moderation pipeline (including
          Creem&apos;s Content Moderation API) prior to AI generation. Prohibited
          or NSFW submissions are blocked immediately.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          5. Creative &amp; Non-Medical Disclaimer
        </h2>
        <p>{COMPLIANCE_DISCLAIMER}</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-[#2A221C]">
          6. Refunds &amp; Support Contact
        </h2>
        <p>
          Refund eligibility and technical resolution procedures are described
          in our{" "}
          <Link href="/refund" className="underline underline-offset-4">
            Refund Policy
          </Link>
          . For any order questions, vault link recovery, or support requests,
          contact{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-medium underline underline-offset-4"
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}
