import crypto from "crypto";
import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { verifyLemonSqueezySignature } from "@/lib/payments/lemonsqueezy";
import {
  buildModerationPromptText,
  containsProhibitedContent,
  ensureAndDebitCreemPreviewCredit,
  getCreemApiBaseUrl,
  moderatePromptWithCreem,
  verifyCreemSignature,
} from "@/lib/payments/creem";
import { toPublicOrderDTO } from "@/lib/storage/order-store";
import { buildWatermarkSvg, createWatermarkedPreview } from "@/lib/ai/watermark";
import {
  extractOpenRouterImageUrl,
  orderPawBridgeScenesForStyle,
} from "@/lib/ai/image-provider";
import { generateEmpatheticText } from "@/lib/ai/text-provider";
import { parseCleanModeParam, resolveCleanModeState } from "@/lib/clean-mode";
import { normalizeSource, summarizeFunnelEvents } from "@/lib/analytics/funnel-store";
import { normalizeHost, resolveBrandForHost } from "@/lib/domain-routing";
import type { FunnelEventRecord } from "@/types/analytics";
import {
  buildAuraDeckImagePrompt,
  buildPawBridgeImagePrompt,
  extractTeaserExcerpt,
} from "@/lib/ai/prompts";
import {
  AuraDeckInputSchema,
  PawBridgeInputSchema,
  type OrderRecord,
} from "@/types/order";

describe("Lemon Squeezy HMAC-SHA256 Webhook Verification", () => {
  const secret = "whsec_test_secret_12345";
  const body = JSON.stringify({
    meta: { event_name: "order_created", custom_data: { order_id: "ord_123" } },
  });

  it("accepts a valid HMAC-SHA256 signature", () => {
    const validSig = crypto
      .createHmac("sha256", secret)
      .update(body, "utf8")
      .digest("hex");
    expect(verifyLemonSqueezySignature(body, validSig, secret)).toBe(true);
  });

  it("rejects tampered body or invalid signatures", () => {
    const validSig = crypto
      .createHmac("sha256", secret)
      .update(body, "utf8")
      .digest("hex");
    expect(verifyLemonSqueezySignature(`${body} `, validSig, secret)).toBe(false);
    expect(verifyLemonSqueezySignature(body, "deadbeef", secret)).toBe(false);
    expect(verifyLemonSqueezySignature(body, null, secret)).toBe(false);
    expect(verifyLemonSqueezySignature(body, validSig, "")).toBe(false);
  });
});

describe("Server-Side Paywall Gating (toPublicOrderDTO)", () => {
  const baseOrder: OrderRecord = {
    id: "00000000-0000-4000-8000-000000000001",
    brand: "pawbridge",
    status: "preview",
    tierId: null,
    amountCents: null,
    currency: "USD",
    customerEmail: null,
    inputPayload: {
      brand: "pawbridge",
      petName: "Milo",
      speciesOrBreed: "Golden Retriever",
      personalityQuirks: "Stealing warm socks",
      favoriteMemory: "Sunday sunbeams",
      artStyle: "sunlit-meadow",
      uploadedPhotos: ["/samples/paw-before.jpg"],
    },
    previewImageUrl: "data:image/jpeg;base64,abc",
    previewExcerpt: "Hey, it's me—Milo.",
    fullText: "Hey, it's me—Milo.\n\nSecret paragraph 2.\n\nSecret paragraph 3.",
    hdAssets: [
      {
        id: "asset-1",
        title: "Milo · Sunlit Meadow",
        sceneLabel: "Sunlit Meadow",
        url: "/samples/paw-after-1.jpg",
        width: 3000,
        height: 3000,
        aspectRatio: "1:1",
      },
    ],
    paymentProvider: null,
    externalOrderId: null,
    emailSentAt: null,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 7 * 86400_000).toISOString(),
  };

  it("never leaks fullText or hdAssets while status is preview or pending_payment", () => {
    const previewDto = toPublicOrderDTO(baseOrder);
    expect(previewDto.isUnlocked).toBe(false);
    expect(previewDto.fullText).toBeNull();
    expect(previewDto.hdAssets).toEqual([]);
    expect(previewDto.lockedParagraphCount).toBe(2);

    const pendingDto = toPublicOrderDTO({ ...baseOrder, status: "pending_payment" });
    expect(pendingDto.isUnlocked).toBe(false);
    expect(pendingDto.fullText).toBeNull();
    expect(pendingDto.hdAssets).toEqual([]);
  });

  it("unlocks fullText and hdAssets once status is completed", () => {
    const unlockedDto = toPublicOrderDTO({ ...baseOrder, status: "completed" });
    expect(unlockedDto.isUnlocked).toBe(true);
    expect(unlockedDto.fullText).toContain("Secret paragraph 2.");
    expect(unlockedDto.hdAssets).toHaveLength(1);
  });
});

describe("Server-Side Watermarking Pipeline (sharp)", () => {
  it("produces a valid 720x720 watermarked JPEG data URL", async () => {
    const rawPng = await sharp({
      create: {
        width: 1200,
        height: 900,
        channels: 3,
        background: { r: 214, g: 175, b: 122 },
      },
    })
      .png()
      .toBuffer();

    const result = await createWatermarkedPreview(rawPng, "pawbridge", 720);
    expect(result.width).toBe(720);
    expect(result.height).toBe(720);
    expect(result.dataUrl.startsWith("data:image/jpeg;base64,")).toBe(true);

    const meta = await sharp(result.buffer).metadata();
    expect(meta.format).toBe("jpeg");
    expect(meta.width).toBe(720);
    expect(meta.height).toBe(720);
  });

  it("renders watermark overlay using pure SVG paths with zero system-font <text> tags", () => {
    const svg = buildWatermarkSvg(720, 720, "pawbridge").toString("utf8");
    expect(svg).not.toContain("<text");
    expect(svg).toContain("<path");
  });
});

describe("Input Validation & Prompt Builders", () => {
  it("validates PawBridge & AuraDeck schemas and builds rich prompts", () => {
    const paw = PawBridgeInputSchema.parse({
      brand: "pawbridge",
      petName: "Milo",
      speciesOrBreed: "Golden Retriever",
      personalityQuirks: "Stealing warm socks",
      artStyle: "sunlit-meadow",
      uploadedPhotos: ["/samples/paw-before.jpg"],
    });
    const pawPrompt = buildPawBridgeImagePrompt(paw, "in a golden meadow");
    expect(pawPrompt).toContain("Milo");
    expect(pawPrompt).toContain("Golden Retriever");

    const aura = AuraDeckInputSchema.parse({
      brand: "auradeck",
      dilemma: "Deciding whether to move cities for a fresh start",
      mood: "At a Crossroads",
      artStyle: "vintage-gold-foil",
      focusArea: "Career & Direction",
    });
    const auraPrompt = buildAuraDeckImagePrompt(aura, "The Midnight Compass");
    expect(auraPrompt).toContain("The Midnight Compass");
    expect(auraPrompt).toContain("Strictly NO text");

    const excerpt = extractTeaserExcerpt(
      "First calm sentence. Second gentle sentence. Third hidden sentence.\n\nSecond paragraph."
    );
    expect(excerpt).toBe("First calm sentence. Second gentle sentence.");

    const cloudScenes = orderPawBridgeScenesForStyle("cloud-sanctuary", 4);
    expect(cloudScenes).toHaveLength(4);
    expect(cloudScenes[0].id).toBe("cloud-sanctuary");

    const filmScenes = orderPawBridgeScenesForStyle("golden-hour-film", 4);
    expect(filmScenes[0].id).toBe("garden-path");
  });

  it("weaves pet name and personality quirks directly into the free teaser excerpt", async () => {
    const prevMode = process.env.APP_MODE;
    process.env.APP_MODE = "mock";
    try {
      const generated = await generateEmpatheticText({
        brand: "pawbridge",
        petName: "Milo",
        speciesOrBreed: "Golden Retriever",
        personalityQuirks: "stealing warm socks from the laundry basket",
        favoriteMemory: "Sunday naps",
        artStyle: "sunlit-meadow",
        uploadedPhotos: ["/samples/paw-before.jpg"],
      });
      expect(generated.previewExcerpt).toContain("Milo");
      expect(generated.previewExcerpt).toContain("stealing warm socks");
    } finally {
      if (prevMode === undefined) {
        delete process.env.APP_MODE;
      } else {
        process.env.APP_MODE = prevMode;
      }
    }
  });
});

describe("Studio Clean Recording Mode (?clean=1)", () => {
  it("parses valid and invalid clean query parameters", () => {
    expect(parseCleanModeParam("1")).toBe(true);
    expect(parseCleanModeParam("TRUE")).toBe(true);
    expect(parseCleanModeParam("0")).toBe(false);
    expect(parseCleanModeParam("false")).toBe(false);
    expect(parseCleanModeParam("yes")).toBeNull();
    expect(parseCleanModeParam("")).toBeNull();
    expect(parseCleanModeParam(null)).toBeNull();
    expect(parseCleanModeParam(undefined)).toBeNull();
  });

  it("persists ?clean=1 across pages and clears on ?clean=0", () => {
    expect(resolveCleanModeState("1", null)).toEqual({
      isClean: true,
      nextStorageAction: "set",
    });

    expect(resolveCleanModeState(null, "1")).toEqual({
      isClean: true,
      nextStorageAction: "none",
    });

    expect(resolveCleanModeState("invalid", "1")).toEqual({
      isClean: true,
      nextStorageAction: "none",
    });

    expect(resolveCleanModeState("0", "1")).toEqual({
      isClean: false,
      nextStorageAction: "remove",
    });

    expect(resolveCleanModeState(null, null)).toEqual({
      isClean: false,
      nextStorageAction: "none",
    });
  });
});

describe("Funnel Analytics Aggregation (summarizeFunnelEvents)", () => {
  it("normalizes known social traffic sources safely", () => {
    expect(normalizeSource("IG")).toBe("instagram");
    expect(normalizeSource("tt")).toBe("tiktok");
    expect(normalizeSource("Pin")).toBe("pinterest");
    expect(normalizeSource("fb")).toBe("facebook");
    expect(normalizeSource("yt")).toBe("youtube");
    expect(normalizeSource("")).toBe("direct");
    expect(normalizeSource(null)).toBe("direct");
  });

  it("handles empty events cleanly without NaN or zero-division errors", () => {
    const empty = summarizeFunnelEvents([], 7);
    expect(empty.pawbridge.previewCompletionRate).toBe(0);
    expect(empty.pawbridge.aovCents).toBe(0);
    expect(empty.auradeck.overallConversionRate).toBe(0);
    expect(empty.pawbridge.sources).toEqual([]);
  });

  it("computes per-brand rates, revenue, AOV, and source breakdown", () => {
    const now = new Date().toISOString();
    const events: FunnelEventRecord[] = [
      {
        id: "1",
        brand: "pawbridge",
        event: "landing_view",
        sessionId: "s1",
        source: "ig",
        campaign: null,
        orderId: null,
        tierId: null,
        amountCents: null,
        createdAt: now,
      },
      {
        id: "2",
        brand: "pawbridge",
        event: "landing_view",
        sessionId: "s2",
        source: "tiktok",
        campaign: null,
        orderId: null,
        tierId: null,
        amountCents: null,
        createdAt: now,
      },
      {
        id: "3",
        brand: "pawbridge",
        event: "wizard_start",
        sessionId: "s1",
        source: "ig",
        campaign: null,
        orderId: null,
        tierId: null,
        amountCents: null,
        createdAt: now,
      },
      {
        id: "4",
        brand: "pawbridge",
        event: "wizard_start",
        sessionId: "s2",
        source: "tiktok",
        campaign: null,
        orderId: null,
        tierId: null,
        amountCents: null,
        createdAt: now,
      },
      {
        id: "5",
        brand: "pawbridge",
        event: "preview_generated",
        sessionId: "s1",
        source: "ig",
        campaign: null,
        orderId: "o1",
        tierId: null,
        amountCents: null,
        createdAt: now,
      },
      {
        id: "6",
        brand: "pawbridge",
        event: "checkout_started",
        sessionId: "s1",
        source: "ig",
        campaign: null,
        orderId: "o1",
        tierId: "pawbridge_complete",
        amountCents: 1999,
        createdAt: now,
      },
      {
        id: "7",
        brand: "pawbridge",
        event: "order_paid",
        sessionId: null,
        source: "direct",
        campaign: null,
        orderId: "o1",
        tierId: "pawbridge_complete",
        amountCents: 1999,
        createdAt: now,
      },
    ];

    const summary = summarizeFunnelEvents(events, 7);
    expect(summary.pawbridge.landingViews).toBe(2);
    expect(summary.pawbridge.wizardStarts).toBe(2);
    expect(summary.pawbridge.previewsGenerated).toBe(1);
    expect(summary.pawbridge.previewCompletionRate).toBe(50);
    expect(summary.pawbridge.checkoutToPaidRate).toBe(100);
    expect(summary.pawbridge.overallConversionRate).toBe(50);
    expect(summary.pawbridge.totalRevenueCents).toBe(1999);
    expect(summary.pawbridge.aovCents).toBe(1999);
    expect(summary.pawbridge.sources.some((s) => s.source === "instagram")).toBe(true);
    expect(summary.auradeck.landingViews).toBe(0);
  });
});

describe("Dual-Domain Host Routing (resolveBrandForHost)", () => {
  const cfg = {
    pawbridgeUrl: "https://pawbridge.art",
    auradeckUrl: "https://www.auradeck.co/",
  };

  it("normalizes protocol, ports, paths, and leading www", () => {
    expect(normalizeHost("https://www.PawBridge.art:443/pawbridge")).toBe("pawbridge.art");
    expect(normalizeHost("localhost:3000")).toBe("localhost");
    expect(normalizeHost("")).toBe("");
    expect(normalizeHost(null)).toBe("");
  });

  it("routes custom domains to the matching brand and ignores localhost/preview hosts", () => {
    expect(resolveBrandForHost("pawbridge.art", cfg)).toBe("pawbridge");
    expect(resolveBrandForHost("www.pawbridge.art", cfg)).toBe("pawbridge");
    expect(resolveBrandForHost("auradeck.co", cfg)).toBe("auradeck");
    expect(resolveBrandForHost("www.auradeck.co:443", cfg)).toBe("auradeck");
    expect(resolveBrandForHost("localhost:3000", cfg)).toBeNull();
    expect(resolveBrandForHost("echo-oracle-git-main.vercel.app", cfg)).toBeNull();
  });

  it("routes pawbridgeart.com domains by default without explicit env configuration", () => {
    const prevPawUrl = process.env.NEXT_PUBLIC_PAWBRIDGE_URL;
    delete process.env.NEXT_PUBLIC_PAWBRIDGE_URL;
    try {
      expect(resolveBrandForHost("www.pawbridgeart.com")).toBe("pawbridge");
      expect(resolveBrandForHost("pawbridgeart.com")).toBe("pawbridge");
      expect(resolveBrandForHost("localhost:3000")).toBeNull();
    } finally {
      if (prevPawUrl === undefined) {
        delete process.env.NEXT_PUBLIC_PAWBRIDGE_URL;
      } else {
        process.env.NEXT_PUBLIC_PAWBRIDGE_URL = prevPawUrl;
      }
    }
  });
});

describe("Creem.io Payment Helpers", () => {
  it("verifies creem-signature HMAC-SHA256 digests and rejects tampering", () => {
    const rawBody = JSON.stringify({
      eventType: "checkout.completed",
      object: { metadata: { order_id: "ord_123" } },
    });
    const secret = "whsec_creem_test_secret";
    const validSig = crypto
      .createHmac("sha256", secret)
      .update(rawBody, "utf8")
      .digest("hex");

    expect(verifyCreemSignature(rawBody, validSig, secret)).toBe(true);
    expect(verifyCreemSignature(rawBody, validSig.toUpperCase(), secret)).toBe(true);
    expect(verifyCreemSignature(rawBody, "deadbeef", secret)).toBe(false);
    expect(verifyCreemSignature(rawBody, validSig, "wrong_secret")).toBe(false);
    expect(verifyCreemSignature("", validSig, secret)).toBe(false);
  });

  it("selects test-api for creem_test_ keys and api.creem.io for live keys", () => {
    expect(getCreemApiBaseUrl("creem_test_abc123")).toBe("https://test-api.creem.io");
    expect(getCreemApiBaseUrl("creem_live_abc123")).toBe("https://api.creem.io");
    expect(getCreemApiBaseUrl(undefined)).toBe("https://api.creem.io");
  });

  it("formats moderation prompts and blocks NSFW/prohibited content locally before AI generation", async () => {
    const safePrompt = buildModerationPromptText({
      brand: "pawbridge",
      petName: "Barnaby",
      speciesOrBreed: "Golden Retriever",
      personalityQuirks: "Steals socks and naps in sunlit meadows",
      favoriteMemory: "Sunset walks by the lake",
      artStyle: "sunlit-meadow",
      uploadedPhotos: ["/samples/paw-before.jpg"],
    });
    expect(safePrompt).toContain("Barnaby");
    expect(safePrompt).toContain("Uploaded Reference Photos: 1");
    expect(containsProhibitedContent(safePrompt)).toBe(false);

    const nsfwResult = await moderatePromptWithCreem({
      prompt: "Generate nsfw nude explicit scene",
      externalId: "test_nsfw_01",
    });
    expect(nsfwResult.allowed).toBe(false);
    expect(nsfwResult.decision).toBe("deny");

    const prevKey = process.env.CREEM_API_KEY;
    delete process.env.CREEM_API_KEY;
    try {
      const okResult = await moderatePromptWithCreem({
        prompt: safePrompt,
        externalId: "test_safe_01",
      });
      expect(okResult.allowed).toBe(true);
    } finally {
      if (prevKey !== undefined) {
        process.env.CREEM_API_KEY = prevKey;
      }
    }
  });
});

describe("OpenRouter Unified AI Helpers", () => {
  it("extracts image data URLs from message.images or content blocks safely", () => {
    expect(
      extractOpenRouterImageUrl({
        choices: [
          {
            message: {
              images: [
                {
                  type: "image_url",
                  image_url: { url: "data:image/png;base64,iVBORw0KGgo=" },
                },
              ],
            },
          },
        ],
      })
    ).toBe("data:image/png;base64,iVBORw0KGgo=");

    expect(
      extractOpenRouterImageUrl({
        choices: [
          {
            message: {
              content: [
                { type: "text", text: "ok" },
                {
                  type: "image_url",
                  image_url: { url: "https://cdn.example.com/out.jpg" },
                },
              ],
            },
          },
        ],
      })
    ).toBe("https://cdn.example.com/out.jpg");

    expect(
      extractOpenRouterImageUrl({
        data: [{ url: "https://cdn.example.com/flux.jpg" }],
      })
    ).toBe("https://cdn.example.com/flux.jpg");

    expect(
      extractOpenRouterImageUrl({
        data: [{ b64_json: "iVBORw0KGgo=" }],
      })
    ).toBe("data:image/png;base64,iVBORw0KGgo=");

    expect(extractOpenRouterImageUrl(null)).toBeNull();
    expect(extractOpenRouterImageUrl({ choices: [] })).toBeNull();
  });

  it("debits preview generation wallet with moderation_id for Creem Steps 6-7", async () => {
    const prevKey = process.env.CREEM_API_KEY;
    const prevFetch = globalThis.fetch;
    const calls: Array<{ url: string; method?: string; body?: string }> = [];

    process.env.CREEM_API_KEY = "creem_live_test_mock_key";
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      calls.push({
        url,
        method: init?.method,
        body: typeof init?.body === "string" ? init.body : undefined,
      });

      if (url.endsWith("/v1/customer-credits/accounts") && init?.method === "GET") {
        return new Response(
          JSON.stringify({
            items: [{ id: "cca_test123", name: "generation", customer_id: "cust_01" }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.endsWith("/v1/customer-credits/accounts/cca_test123/debit")) {
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      return new Response("Not found", { status: 404 });
    }) as typeof fetch;

    try {
      const result = await ensureAndDebitCreemPreviewCredit({
        orderId: "ord_preview_01",
        moderationId: "mod_abc123",
      });
      expect(result).toEqual({ debited: true, accountId: "cca_test123" });
      expect(calls).toHaveLength(2);
      expect(calls[1].method).toBe("POST");
      expect(JSON.parse(calls[1].body || "{}")).toMatchObject({
        amount: "1",
        reference: "ord_preview_01",
        moderation_id: "mod_abc123",
      });
    } finally {
      globalThis.fetch = prevFetch;
      if (prevKey === undefined) {
        delete process.env.CREEM_API_KEY;
      } else {
        process.env.CREEM_API_KEY = prevKey;
      }
    }
  });
});
