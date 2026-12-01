import crypto from "crypto";
import type { PricingTier } from "@/config/brands";
import type { BrandId } from "@/types/order";
import { getAppUrl, isLiveMode } from "@/lib/utils";

export interface CreemCheckoutResult {
  checkoutUrl: string;
  provider: "creem";
}

/**
 * Resolves the Creem REST API base URL. Uses test-api when CREEM_TEST_MODE=true
 * or when a test API key (creem_test_*) is configured.
 */
export function getCreemApiBaseUrl(apiKey?: string | null): string {
  if (
    process.env.CREEM_TEST_MODE === "true" ||
    Boolean(apiKey?.startsWith("creem_test_"))
  ) {
    return "https://test-api.creem.io";
  }
  return "https://api.creem.io";
}

/**
 * Verifies Creem's `creem-signature` HMAC-SHA256 hex digest over the raw body.
 */
export function verifyCreemSignature(
  rawBody: string,
  signatureHex: string,
  secret: string
): boolean {
  if (!rawBody || !signatureHex || !secret) return false;
  const normalizedSig = signatureHex.trim().toLowerCase();
  const digest = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  const sigBuf = Buffer.from(normalizedSig, "utf8");
  const digestBuf = Buffer.from(digest, "utf8");
  if (sigBuf.length !== digestBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, digestBuf);
}

/**
 * Creates a hosted Creem checkout session when running in live mode with
 * CREEM_API_KEY and the tier's CREEM_PRODUCT_* configured. Returns null when
 * Creem is not active so the caller can fall back to Lemon Squeezy or mock.
 */
export async function createCreemCheckoutSession(params: {
  orderId: string;
  brand: BrandId;
  tier: PricingTier;
  customerEmail?: string | null;
}): Promise<CreemCheckoutResult | null> {
  const apiKey = process.env.CREEM_API_KEY;
  const productId = process.env[params.tier.creemProductEnvKey];

  if (!isLiveMode() || !apiKey || !productId) {
    return null;
  }

  const appUrl = getAppUrl(params.brand);
  const baseUrl = getCreemApiBaseUrl(apiKey);

  const response = await fetch(`${baseUrl}/v1/checkouts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      product_id: productId,
      request_id: params.orderId,
      success_url: `${appUrl}/order/${params.orderId}?unlocked=1`,
      ...(params.customerEmail
        ? { customer: { email: params.customerEmail } }
        : {}),
      metadata: {
        order_id: params.orderId,
        brand: params.brand,
        tier_id: params.tier.id,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Creem checkout error: ${response.status} ${errText}`);
  }

  const data = (await response.json()) as { checkout_url?: string };
  if (!data?.checkout_url) {
    throw new Error("Creem checkout response missing checkout_url");
  }

  return {
    checkoutUrl: data.checkout_url,
    provider: "creem",
  };
}
