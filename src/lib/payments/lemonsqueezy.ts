import crypto from "crypto";
import type { PricingTier } from "@/config/brands";
import type { BrandId } from "@/types/order";
import { getAppUrl, isLiveMode } from "@/lib/utils";

import { createCreemCheckoutSession } from "@/lib/payments/creem";

export interface CheckoutSessionResult {
  checkoutUrl: string;
  provider: "creem" | "lemonsqueezy" | "mock";
}

/**
 * Constant-time HMAC-SHA256 verification for Lemon Squeezy webhook requests (`X-Signature`).
 */
export function verifyLemonSqueezySignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader || !secret) return false;
  const hmac = crypto.createHmac("sha256", secret);
  const expectedDigest = hmac.update(rawBody, "utf8").digest("hex");

  const expectedBuf = Buffer.from(expectedDigest, "hex");
  let providedBuf: Buffer;
  try {
    providedBuf = Buffer.from(signatureHeader.trim(), "hex");
  } catch {
    return false;
  }

  if (expectedBuf.length === 0 || expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

/**
 * Creates a Lemon Squeezy Checkout URL (supporting Apple Pay, Google Pay, and global VAT/sales tax)
 * or routes to the local Mock Apple Pay simulator when APP_MODE=mock.
 */
export async function createCheckoutSession(params: {
  orderId: string;
  brand: BrandId;
  tier: PricingTier;
  customerEmail?: string | null;
}): Promise<CheckoutSessionResult> {
  const creemCheckout = await createCreemCheckoutSession(params);
  if (creemCheckout) {
    return creemCheckout;
  }

  const appUrl = getAppUrl(params.brand);

  const apiKey = process.env.LEMONSQUEEZY_API_KEY;
  const storeId = process.env.LEMONSQUEEZY_STORE_ID;
  const variantId = process.env[params.tier.envVariantKey];

  if (!isLiveMode() || !apiKey || !storeId || !variantId) {
    const query = new URLSearchParams({
      orderId: params.orderId,
      brand: params.brand,
      tierId: params.tier.id,
      ...(params.customerEmail ? { email: params.customerEmail } : {}),
    });
    return {
      checkoutUrl: `/checkout/mock?${query.toString()}`,
      provider: "mock",
    };
  }

  const response = await fetch("https://api.lemonsqueezy.com/v1/checkouts", {
    method: "POST",
    headers: {
      Accept: "application/vnd.api+json",
      "Content-Type": "application/vnd.api+json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      data: {
        type: "checkouts",
        attributes: {
          checkout_data: {
            email: params.customerEmail || undefined,
            custom: {
              order_id: params.orderId,
              brand: params.brand,
              tier_id: params.tier.id,
            },
          },
          product_options: {
            redirect_url: `${appUrl}/order/${params.orderId}?unlocked=1`,
            receipt_button_text: "Open Your Keepsake Vault",
            receipt_link_url: `${appUrl}/order/${params.orderId}`,
          },
          checkout_options: {
            embed: false,
            media: true,
            logo: true,
            dark: params.brand === "auradeck",
          },
        },
        relationships: {
          store: {
            data: { type: "stores", id: String(storeId) },
          },
          variant: {
            data: { type: "variants", id: String(variantId) },
          },
        },
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Lemon Squeezy checkout creation failed (${response.status}): ${errText}`);
  }

  const json = (await response.json()) as {
    data?: { attributes?: { url?: string } };
  };
  const url = json.data?.attributes?.url;
  if (!url) {
    throw new Error("Lemon Squeezy response did not include a checkout URL");
  }

  return { checkoutUrl: url, provider: "lemonsqueezy" };
}
