import Link from "next/link";
import { ArrowLeft, Heart, Mail } from "lucide-react";
import { COMPLIANCE_DISCLAIMER, SUPPORT_EMAIL } from "@/config/brands";

interface LegalPageLayoutProps {
  title: string;
  lastUpdated: string;
  activeTab: "terms" | "privacy" | "refund";
  children: React.ReactNode;
}

const LEGAL_TABS = [
  { id: "terms" as const, label: "Terms of Service", href: "/terms" },
  { id: "privacy" as const, label: "Privacy Policy", href: "/privacy" },
  { id: "refund" as const, label: "Refund Policy", href: "/refund" },
];

/**
 * Shared responsive layout for public Terms, Privacy, and Refund compliance pages.
 */
export function LegalPageLayout({
  title,
  lastUpdated,
  activeTab,
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="ambient-pawbridge min-h-dvh w-full bg-[#FAF7F2] text-[#2A221C] sm:py-8">
      <div className="mx-auto flex min-h-dvh w-full max-w-[680px] flex-col bg-[#FAF7F2] sm:min-h-0 sm:rounded-[28px] sm:border sm:border-[#B88450]/20 sm:shadow-xl sm:shadow-[#6E4B28]/10">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B88450]/15 px-5 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#7A5430] transition hover:bg-black/5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to PawBridge
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-[#2A221C]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B88450]/15 text-[#986535] ring-1 ring-[#B88450]/30">
              <Heart className="h-3 w-3 fill-current" />
            </span>
            <span>PawBridge</span>
          </Link>
        </header>

        <nav
          aria-label="Legal navigation"
          className="flex flex-wrap gap-2 border-b border-[#B88450]/10 bg-[#F4EDE3]/60 px-5 py-3"
        >
          {LEGAL_TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  isActive
                    ? "bg-[#2A221C] text-[#FAF7F2]"
                    : "bg-white/80 text-[#6E6258] hover:bg-white hover:text-[#2A221C]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <main className="flex-1 px-6 py-7">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A76E38] uppercase">
            Legal &amp; Support
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#2A221C]">
            {title}
          </h1>
          <p className="mt-1.5 text-xs text-[#7A6D62]">
            Last updated: {lastUpdated} · Domain:{" "}
            <span className="font-medium text-[#4A3E35]">
              www.pawbridgeart.com
            </span>
          </p>

          <div className="mt-6 space-y-5 text-[13.5px] leading-relaxed text-[#3F342C]">
            {children}
          </div>
        </main>

        <footer className="border-t border-[#B88450]/15 bg-[#F4EDE3] px-6 py-5 text-xs text-[#6E6258] sm:rounded-b-[28px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#4A3E35]">
              <Mail className="h-3.5 w-3.5 text-[#8D5D2E]" />
              Customer Support:{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="underline decoration-dotted underline-offset-4 hover:text-[#2A221C]"
              >
                {SUPPORT_EMAIL}
              </a>
            </span>
            <span className="text-[11px] opacity-80">PawBridge Art</span>
          </div>
          <p className="mt-3 text-[11px] leading-5 opacity-85">
            {COMPLIANCE_DISCLAIMER}
          </p>
        </footer>
      </div>
    </div>
  );
}
