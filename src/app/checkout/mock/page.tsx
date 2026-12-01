"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { BRAND_CONFIGS, getTierById } from "@/config/brands";
import type { BrandId } from "@/types/order";
import { MobileShell } from "@/components/shared/MobileShell";
import { useCleanMode } from "@/components/shared/CleanModeContext";

function MockCheckoutInner() {
  const router = useRouter();
  const params = useSearchParams();
  const orderId = params.get("orderId") || "";
  const brandId = (params.get("brand") === "auradeck" ? "auradeck" : "pawbridge") as BrandId;
  const tierId = params.get("tierId") || "";
  const initialEmail = params.get("email") || "";

  const brand = BRAND_CONFIGS[brandId];
  const tier = getTierById(brandId, tierId) || brand.tiers[0];
  const isDark = brand.theme === "dark";
  const isClean = useCleanMode();

  const [paymentMethod, setPaymentMethod] = useState<"express" | "card">("express");
  const [receiptEmail, setReceiptEmail] = useState(initialEmail);
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [cardExpiry, setCardExpiry] = useState("12 / 29");
  const [cardCvc, setCardCvc] = useState("424");
  const [processing, setProcessing] = useState(false);
  const [paidSuccess, setPaidSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputCls = isDark
    ? "w-full rounded-xl border border-[#D4AF37]/25 bg-[#0E0C19] px-3.5 py-2.5 text-sm text-[#F5EDD9] placeholder:text-[#7E7691] focus:border-[#D4AF37] focus:outline-none"
    : "w-full rounded-xl border border-[#B88450]/25 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2A221C] placeholder:text-[#9D8E82] focus:border-[#B88450] focus:outline-none";

  const handleCompletePayment = async () => {
    setError(null);
    const trimmedEmail = receiptEmail.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid receipt email or leave blank.");
      return;
    }

    setProcessing(true);
    try {
      const res = await fetch("/api/checkout/mock-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          tierId: tier.id,
          email: trimmedEmail || undefined,
        }),
      });
      const data = (await res.json()) as { redirectUrl?: string; error?: string };
      if (!res.ok || !data.redirectUrl) {
        throw new Error(data.error || "Payment simulation failed");
      }
      setPaidSuccess(true);
      setTimeout(() => {
        router.push(data.redirectUrl!);
      }, 650);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment error");
      setProcessing(false);
    }
  };

  return (
    <MobileShell
      brand={brandId}
      backHref={`/${brandId}/create`}
      backLabel="Back"
      hideCreateCta
    >
      <div className="space-y-5 px-5 pt-6 pb-12">
        <div className="text-center">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-[10.5px] font-semibold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
            <Lock className="h-3 w-3" />
            {isClean ? "Encrypted 256-Bit Checkout" : "Secure Checkout · Demo Sandbox Mode"}
          </span>
          <h1 className="font-display mt-2.5 text-3xl font-semibold">
            Complete Your Order
          </h1>
          <p className="mt-1 text-xs opacity-75">
            {isClean
              ? "Instant unlock — delivers your watermark-free 3000×3000px HD vault immediately."
              : "Local demo checkout ($0 real charge) — unlocks your real HD vault immediately."}
          </p>
        </div>

        {/* Order Summary Card */}
        <div
          className={`rounded-3xl border p-5 ${
            isDark
              ? "border-[#D4AF37]/25 bg-[#141222]"
              : "border-[#B88450]/25 bg-white shadow-sm"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase opacity-65">
                {brand.name}
              </p>
              <h2 className="mt-0.5 text-base font-semibold">{tier.name}</h2>
              <p className="text-xs opacity-70">{tier.sublabel}</p>
            </div>
            <div className="shrink-0 text-right">
              {tier.originalPriceDisplay && (
                <p className="font-price text-xs line-through opacity-45">
                  {tier.originalPriceDisplay}
                </p>
              )}
              <p className="font-price text-3xl font-bold">{tier.priceDisplay}</p>
            </div>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-current/10 pt-3 text-xs opacity-80">
            <div className="flex justify-between">
              <span>HD Assets Included</span>
              <span className="font-medium">{tier.assetCount} Watermark-Free 3000px</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated Tax (MoR Included)</span>
              <span className="font-medium">$0.00</span>
            </div>
            <div className="flex justify-between pt-1 text-sm font-semibold opacity-100">
              <span>Total Due Today</span>
              <span className="font-price">{tier.priceDisplay} USD</span>
            </div>
          </div>
        </div>

        {/* Receipt Email Input */}
        <div
          className={`rounded-3xl border p-4 space-y-3 ${
            isDark
              ? "border-[#D4AF37]/20 bg-[#141222]"
              : "border-[#B88450]/20 bg-white shadow-2xs"
          }`}
        >
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium">
              <Mail className="h-3.5 w-3.5 opacity-75" />
              Receipt &amp; HD Backup Email (optional)
            </label>
            <input
              type="email"
              value={receiptEmail}
              onChange={(e) => setReceiptEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputCls}
            />
          </div>

          {/* Payment Method Tabs */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setPaymentMethod("express")}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                paymentMethod === "express"
                  ? isDark
                    ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#E7C967]"
                    : "border-[#2A221C] bg-[#2A221C] text-[#FAF7F2]"
                  : "border-current/15 opacity-70"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Apple / Google Pay
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("card")}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                paymentMethod === "card"
                  ? isDark
                    ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#E7C967]"
                    : "border-[#2A221C] bg-[#2A221C] text-[#FAF7F2]"
                  : "border-current/15 opacity-70"
              }`}
            >
              <CreditCard className="h-3.5 w-3.5" />
              Credit / Debit Card
            </button>
          </div>

          {paymentMethod === "card" && (
            <div className="space-y-2.5 pt-1">
              <div>
                <label className="mb-1 block text-[11px] font-medium opacity-75">
                  {isClean ? "Card Number" : "Test Card Number (Sandbox)"}
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-medium opacity-75">
                    Expiry
                  </label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium opacity-75">
                    CVC
                  </label>
                  <input
                    type="text"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs font-medium text-rose-500">
            {error}
          </div>
        )}

        {/* Primary Pay Button */}
        <button
          type="button"
          disabled={processing || !orderId}
          onClick={handleCompletePayment}
          className={`flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-semibold shadow-lg transition active:scale-[0.98] disabled:opacity-70 ${
            paidSuccess
              ? "bg-emerald-600 text-white"
              : paymentMethod === "express"
              ? "bg-black text-white hover:bg-zinc-900"
              : isDark
              ? "bg-gradient-to-r from-[#D4AF37] via-[#E8CC70] to-[#C89F2B] text-[#0A0912]"
              : "bg-[#2A221C] text-[#FAF7F2]"
          }`}
        >
          {paidSuccess ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>Payment Approved! Opening HD Vault...</span>
            </>
          ) : processing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Authorizing &amp; Generating HD Vault...</span>
            </>
          ) : paymentMethod === "express" ? (
            <>
              <Smartphone className="h-4 w-4" />
              <span>Pay with Apple Pay / Google Pay · {tier.priceDisplay}</span>
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" />
              <span>Pay {tier.priceDisplay} Now</span>
            </>
          )}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] opacity-65">
          <ShieldCheck className="h-3.5 w-3.5" />
          {isClean
            ? "Secured by Lemon Squeezy · Instant digital delivery & 7-day private vault"
            : "Demo Sandbox active · Switch APP_MODE=live in .env.local for real Lemon Squeezy billing"}
        </p>
      </div>
    </MobileShell>
  );
}

export default function MockCheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#0A0912] text-sm text-[#E7C967]">
          Loading secure checkout...
        </div>
      }
    >
      <MockCheckoutInner />
    </Suspense>
  );
}
