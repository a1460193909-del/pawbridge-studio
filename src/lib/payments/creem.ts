import crypto from "crypto";
import type { PricingTier } from "@/config/brands";
import type { BrandId, WizardInput } from "@/types/order";
import { getAppUrl, isLiveMode } from "@/lib/utils";

export interface CreemCheckoutResult {
  checkoutUrl: string;
  provider: "creem";
}

export interface CreemModerationResult {
  allowed: boolean;
  decision: "allow" | "flag" | "deny";
  moderationId: string | null;
  provider: "creem" | "local";
  reason?: string;
}

const PROHIBITED_CONTENT_PATTERN =
  /\b(nsfw|porn|pornography|xxx|nude|nudity|naked|erotic|explicit\s+sex|sexual\s+act|hentai|fetish|bdsm|bestiality|zoophilia|csam|child\s+porn|rape|suicide|self-harm|beheading|gore)\b/i;

/**
 * Formats user wizard inputs into a plain screening prompt for Creem Moderation API.
 */
export function buildModerationPromptText(input: WizardInput): string {
  if (input.brand === "pawbridge") {
    return [
      `AI Pet Memorial Portrait (${input.artStyle})`,
      `Pet Name: ${input.petName}`,
      `Species/Breed: ${input.speciesOrBreed || "Companion pet"}`,
      `Quirks & Personality: ${input.personalityQuirks}`,
      input.favoriteMemory ? `Favorite Memory: ${input.favoriteMemory}` : null,
      `Uploaded Reference Photos: ${input.uploadedPhotos.length}`,
    ]
      .filter(Boolean)
      .join(" | ");
  }

  return [
    `Art Nouveau Oracle Card (${input.artStyle})`,
    `Mood: ${input.mood}`,
    `Focus Area: ${input.focusArea}`,
    input.seekerName ? `Seeker: ${input.seekerName}` : null,
    `Reflection: ${input.dilemma}`,
  ]
    .filter(Boolean)
    .join(" | ");
}

/**
 * Local fail-fast check for explicit sexual, NSFW, or illegal terms.
 */
export function containsProhibitedContent(text: string): boolean {
  return PROHIBITED_CONTENT_PATTERN.test(text);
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

/**
 * Screens user generation prompts via Creem's mandatory Content Moderation API
 * (`POST /v1/moderation/prompt`) before running text/image AI generation.
 */
export async function moderatePromptWithCreem(params: {
  prompt: string;
  externalId?: string;
}): Promise<CreemModerationResult> {
  if (!params.prompt.trim() || containsProhibitedContent(params.prompt)) {
    return {
      allowed: false,
      decision: "deny",
      moderationId: null,
      provider: "local",
      reason: "Prohibited or NSFW content detected.",
    };
  }

  const apiKey = process.env.CREEM_API_KEY;
  if (!apiKey) {
    return {
      allowed: true,
      decision: "allow",
      moderationId: null,
      provider: "local",
    };
  }

  const baseUrl = getCreemApiBaseUrl(apiKey);
  const response = await fetch(`${baseUrl}/v1/moderation/prompt`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      prompt: params.prompt,
      ...(params.externalId ? { external_id: params.externalId } : {}),
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("[creem:moderation] API error:", response.status, errText);
    return {
      allowed: false,
      decision: "deny",
      moderationId: null,
      provider: "creem",
      reason: `Moderation check unavailable (${response.status})`,
    };
  }

  const data = (await response.json()) as {
    id?: string;
    decision?: "allow" | "flag" | "deny";
  };
  const decision = data.decision ?? "deny";

  if (decision !== "allow") {
    return {
      allowed: false,
      decision,
      moderationId: data.id ?? null,
      provider: "creem",
      reason: "Submission flagged by content moderation policy.",
    };
  }

  return {
    allowed: true,
    decision: "allow",
    moderationId: data.id ?? null,
    provider: "creem",
  };
}

interface CreemCreditAccount {
  id: string;
  customer_id?: string;
  name?: string;
}

interface CreemCustomer {
  id: string;
  email?: string;
}

function extractCreemList<T>(raw: unknown): T[] {
  if (!raw || typeof raw !== "object") return [];
  if (Array.isArray(raw)) return raw as T[];
  const record = raw as { items?: T[]; data?: T[]; id?: string };
  if (Array.isArray(record.items)) return record.items;
  if (Array.isArray(record.data)) return record.data;
  if (typeof record.id === "string") return [raw as T];
  return [];
}

async function postCreemDebit(params: {
  baseUrl: string;
  apiKey: string;
  accountId: string;
  amount: number;
  reference: string;
  idempotencyKey: string;
  moderationId: string;
}): Promise<Response> {
  return fetch(
    `${params.baseUrl}/v1/customer-credits/accounts/${params.accountId}/debit`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": params.apiKey,
      },
      body: JSON.stringify({
        amount: String(params.amount),
        reference: params.reference,
        idempotency_key: params.idempotencyKey,
        moderation_id: params.moderationId,
      }),
    }
  );
}

async function findOrCreatePreviewGenerationAccount(
  baseUrl: string,
  apiKey: string
): Promise<string> {
  const accListRes = await fetch(`${baseUrl}/v1/customer-credits/accounts`, {
    method: "GET",
    headers: { "x-api-key": apiKey },
  });

  if (accListRes.ok) {
    const accounts = extractCreemList<CreemCreditAccount>(
      await accListRes.json()
    );
    const existing =
      accounts.find(
        (acc) => acc.name === "generation" && acc.id?.startsWith("cca_")
      ) ?? accounts.find((acc) => acc.id?.startsWith("cca_"));
    if (existing?.id) {
      return existing.id;
    }
  }

  const previewEmail =
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "a1460193909@gmail.com";
  let customerId: string | undefined;

  const lookupRes = await fetch(
    `${baseUrl}/v1/customers?email=${encodeURIComponent(previewEmail)}`,
    {
      method: "GET",
      headers: { "x-api-key": apiKey },
    }
  );
  if (lookupRes.ok) {
    const found = extractCreemList<CreemCustomer>(await lookupRes.json());
    customerId = found.find((c) => c.id?.startsWith("cust_"))?.id;
  }

  if (!customerId) {
    const createCustRes = await fetch(`${baseUrl}/v1/customers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        email: previewEmail,
        name: "PawBridge Preview Wallet",
        external_id: "pawbridge_preview_wallet",
      }),
    });

    if (createCustRes.ok) {
      const custData = (await createCustRes.json()) as { id?: string };
      customerId = custData.id;
    } else {
      const fallbackRes = await fetch(`${baseUrl}/v1/customers`, {
        method: "GET",
        headers: { "x-api-key": apiKey },
      });
      if (fallbackRes.ok) {
        const list = extractCreemList<CreemCustomer>(await fallbackRes.json());
        customerId = list.find((c) => c.id?.startsWith("cust_"))?.id;
      }
      if (!customerId) {
        const errText = await createCustRes.text();
        throw new Error(
          `Creem customer setup failed: ${createCustRes.status} ${errText}`
        );
      }
    }
  }

  const createAccRes = await fetch(`${baseUrl}/v1/customer-credits/accounts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      customer_id: customerId,
      name: "generation",
      unit_label: "credits",
      initial_balance: "100",
    }),
  });

  if (!createAccRes.ok) {
    const errText = await createAccRes.text();
    throw new Error(
      `Creem credit account creation failed: ${createAccRes.status} ${errText}`
    );
  }

  const createdAcc = (await createAccRes.json()) as { id?: string };
  if (!createdAcc?.id) {
    throw new Error("Creem credit account creation returned no id");
  }
  return createdAcc.id;
}

/**
 * Completes Creem Gen-AI Step 7 on free preview generations by ensuring a
 * `generation` wallet exists and debiting 1 free credit linked to `moderationId`.
 */
export async function ensureAndDebitCreemPreviewCredit(params: {
  orderId: string;
  moderationId: string;
}): Promise<{ debited: boolean; accountId: string | null }> {
  const apiKey = process.env.CREEM_API_KEY;
  if (!apiKey || !params.moderationId) {
    return { debited: false, accountId: null };
  }

  const baseUrl = getCreemApiBaseUrl(apiKey);
  const accountId = await findOrCreatePreviewGenerationAccount(baseUrl, apiKey);

  let debitRes = await postCreemDebit({
    baseUrl,
    apiKey,
    accountId,
    amount: 1,
    reference: params.orderId,
    idempotencyKey: `preview-debit-${params.orderId}`,
    moderationId: params.moderationId,
  });

  if (debitRes.status === 422) {
    await fetch(`${baseUrl}/v1/customer-credits/accounts/${accountId}/credit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        amount: "100",
        reference: `refill-${params.orderId}`,
        idempotency_key: `refill-${params.orderId}`,
      }),
    });

    debitRes = await postCreemDebit({
      baseUrl,
      apiKey,
      accountId,
      amount: 1,
      reference: params.orderId,
      idempotencyKey: `preview-debit-${params.orderId}`,
      moderationId: params.moderationId,
    });
  }

  if (!debitRes.ok) {
    const errText = await debitRes.text();
    throw new Error(
      `Creem preview credit debit failed: ${debitRes.status} ${errText}`
    );
  }

  return { debited: true, accountId };
}

/**
 * Debits purchased AI generation credits from a buyer's Creem Customer Credits
 * wallet (`cca_*`), attaching the mandatory `moderation_id` for audit compliance.
 */
export async function debitCreemGenerationCredits(params: {
  customerId: string;
  amount: number;
  reference: string;
  moderationId: string;
}): Promise<{ debited: boolean; accountId?: string }> {
  const apiKey = process.env.CREEM_API_KEY;
  if (!apiKey || !params.customerId || !params.moderationId) {
    return { debited: false };
  }

  const baseUrl = getCreemApiBaseUrl(apiKey);
  const listRes = await fetch(`${baseUrl}/v1/customer-credits/accounts`, {
    method: "GET",
    headers: {
      "x-api-key": apiKey,
    },
  });

  if (!listRes.ok) {
    const errText = await listRes.text();
    throw new Error(
      `Creem credit accounts lookup failed: ${listRes.status} ${errText}`
    );
  }

  const accounts = extractCreemList<CreemCreditAccount>(await listRes.json());

  const matchingAccounts = accounts.filter(
    (acc) => acc.customer_id === params.customerId && acc.id?.startsWith("cca_")
  );
  const targetAccount =
    matchingAccounts.find((acc) => acc.name === "generation") ??
    matchingAccounts[0];

  if (!targetAccount) {
    console.warn(
      `[creem:credits] No Customer Credits account (cca_*) found for customer ${params.customerId}`
    );
    return { debited: false };
  }

  const debitRes = await postCreemDebit({
    baseUrl,
    apiKey,
    accountId: targetAccount.id,
    amount: params.amount,
    reference: params.reference,
    idempotencyKey: `debit-${params.reference}`,
    moderationId: params.moderationId,
  });

  if (!debitRes.ok) {
    const errText = await debitRes.text();
    throw new Error(
      `Creem credit debit failed: ${debitRes.status} ${errText}`
    );
  }

  return { debited: true, accountId: targetAccount.id };
}
