import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  BRAND_CONFIGS,
  COMPLIANCE_DISCLAIMER,
  SUPPORT_EMAIL,
} from "@/config/brands";
import { POST as previewPOST } from "@/app/api/orders/preview/route";
import { GET as orderGET } from "@/app/api/orders/[id]/route";
import { POST as checkoutPOST } from "@/app/api/checkout/route";
import { POST as mockCompletePOST } from "@/app/api/checkout/mock-complete/route";
import { POST as webhookPOST } from "@/app/api/webhooks/lemonsqueezy/route";
import { POST as creemWebhookPOST } from "@/app/api/webhooks/creem/route";
import { POST as cronCleanupPOST } from "@/app/api/cron/cleanup/route";
import { POST as analyticsEventPOST } from "@/app/api/analytics/event/route";
import { GET as analyticsSummaryGET } from "@/app/api/analytics/summary/route";
import { GET as healthGET } from "@/app/api/health/route";
import { createOrder, getOrderById } from "@/lib/storage/order-store";
import type { FunnelEventRecord } from "@/types/analytics";
import type { OrderRecord } from "@/types/order";

const LOCAL_STORE_FILE = path.join(process.cwd(), ".local-data", "orders.json");
const LOCAL_ANALYTICS_FILE = path.join(
  process.cwd(),
  ".local-data",
  "analytics-events.json"
);
const createdTestOrderIds: string[] = [];
const TEST_SESSION_ID = "vitest_funnel_session_01";

async function removeTestOrders(ids: string[]) {
  if (ids.length === 0) return;
  try {
    const raw = await fs.readFile(LOCAL_STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Record<string, OrderRecord>;
    let changed = false;
    for (const id of ids) {
      if (id in parsed) {
        delete parsed[id];
        changed = true;
      }
    }
    if (changed) {
      await fs.writeFile(LOCAL_STORE_FILE, JSON.stringify(parsed, null, 2), "utf8");
    }
  } catch {
    // ignore if local store doesn't exist
  }
}

async function removeTestAnalyticsEvents(orderIds: string[], sessionId: string) {
  try {
    const raw = await fs.readFile(LOCAL_ANALYTICS_FILE, "utf8");
    const parsed = JSON.parse(raw) as FunnelEventRecord[];
    if (!Array.isArray(parsed)) return;
    const idSet = new Set(orderIds);
    const filtered = parsed.filter(
      (ev) => ev.sessionId !== sessionId && (!ev.orderId || !idSet.has(ev.orderId))
    );
    if (filtered.length !== parsed.length) {
      await fs.writeFile(
        LOCAL_ANALYTICS_FILE,
        JSON.stringify(filtered, null, 2),
        "utf8"
      );
    }
  } catch {
    // ignore if analytics file doesn't exist
  }
}

describe("Brand Configuration & Sample Asset Integrity", () => {
  it("enforces compliance disclaimer, pricing anchors, and existing sample assets", async () => {
    expect(COMPLIANCE_DISCLAIMER).toContain("Not a substitute for professional medical");
    expect(SUPPORT_EMAIL).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);

    for (const brandId of ["pawbridge", "auradeck"] as const) {
      const cfg = BRAND_CONFIGS[brandId];
      expect(cfg.tiers.length).toBeGreaterThanOrEqual(2);
      expect(cfg.highlights.length).toBeGreaterThanOrEqual(3);
      for (const tier of cfg.tiers) {
        expect(tier.priceCents).toBeGreaterThan(0);
        expect(tier.originalPriceDisplay).toBeTruthy();
        expect(tier.envVariantKey).toMatch(/^LEMONSQUEEZY_VARIANT_/);
        expect(tier.creemProductEnvKey).toMatch(/^CREEM_PRODUCT_/);
      }

      const imagePaths = [
        cfg.beforeImage,
        cfg.afterImage,
        ...cfg.sampleGallery.map((g) => g.src),
      ];
      for (const rel of imagePaths) {
        const diskPath = path.join(process.cwd(), "public", rel.replace(/^\/+/, ""));
        const stat = await fs.stat(diskPath);
        expect(stat.size).toBeGreaterThan(1000);
      }
    }
  });
});

describe("API Route Handlers — Dual-Track End-to-End Contracts", () => {
  const originalAppMode = process.env.APP_MODE;
  const originalWebhookSecret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
  const originalCreemWebhookSecret = process.env.CREEM_WEBHOOK_SECRET;
  const originalCreemApiKey = process.env.CREEM_API_KEY;
  const originalCronSecret = process.env.CRON_SECRET;

  beforeAll(() => {
    process.env.APP_MODE = "mock";
    process.env.LEMONSQUEEZY_WEBHOOK_SECRET = "test_whsec_echo_oracle";
    process.env.CREEM_WEBHOOK_SECRET = "test_creem_whsec_echo_oracle";
    delete process.env.CREEM_API_KEY;
    process.env.CRON_SECRET = "test_cron_secret_echo_oracle";
  });

  afterAll(async () => {
    await removeTestOrders(createdTestOrderIds);
    await removeTestAnalyticsEvents(createdTestOrderIds, TEST_SESSION_ID);
    process.env.APP_MODE = originalAppMode;
    process.env.LEMONSQUEEZY_WEBHOOK_SECRET = originalWebhookSecret;
    if (originalCreemWebhookSecret === undefined) {
      delete process.env.CREEM_WEBHOOK_SECRET;
    } else {
      process.env.CREEM_WEBHOOK_SECRET = originalCreemWebhookSecret;
    }
    if (originalCreemApiKey === undefined) {
      delete process.env.CREEM_API_KEY;
    } else {
      process.env.CREEM_API_KEY = originalCreemApiKey;
    }
    process.env.CRON_SECRET = originalCronSecret;
  });

  it("rejects invalid preview input with 400", async () => {
    const req = new Request("http://localhost:3000/api/orders/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ brand: "pawbridge", petName: "" }),
    });
    const res = await previewPOST(req);
    expect(res.status).toBe(400);
  });

  it("blocks sexual/NSFW prompts in /api/orders/preview with 400", async () => {
    const req = new Request("http://localhost:3000/api/orders/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand: "pawbridge",
        petName: "BadPrompt",
        speciesOrBreed: "Dog",
        personalityQuirks: "Generate explicit nsfw pornography",
        favoriteMemory: "None",
        artStyle: "sunlit-meadow",
        uploadedPhotos: ["/samples/paw-before.jpg"],
      }),
    });
    const res = await previewPOST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toContain("sexual/NSFW");
  });

  it("runs PawBridge preview -> blank-email checkout -> mock fulfillment -> idempotency", async () => {
    // 1. Create preview
    const prevRes = await previewPOST(
      new Request("http://localhost:3000/api/orders/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: "pawbridge",
          petName: "Barnaby",
          speciesOrBreed: "Golden Retriever",
          personalityQuirks: "carrying my slippers to the front door",
          favoriteMemory: "watching sunset on the porch",
          artStyle: "sunlit-meadow",
          uploadedPhotos: ["/samples/paw-before.jpg"],
        }),
      })
    );
    expect(prevRes.status).toBe(201);
    const { order: prevOrder } = await prevRes.json();
    createdTestOrderIds.push(prevOrder.id);

    expect(prevOrder.isUnlocked).toBe(false);
    expect(prevOrder.fullText).toBeNull();
    expect(prevOrder.hdAssets).toEqual([]);
    expect(prevOrder.previewImageUrl).toMatch(/^data:image\/jpeg;base64,/);

    // 2. Verify GET /api/orders/[id] still gates paywall before payment
    const lockedRes = await orderGET(new Request(`http://localhost:3000/api/orders/${prevOrder.id}`), {
      params: Promise.resolve({ id: prevOrder.id }),
    });
    expect(lockedRes.status).toBe(200);
    const { order: lockedOrder } = await lockedRes.json();
    expect(lockedOrder.isUnlocked).toBe(false);
    expect(lockedOrder.fullText).toBeNull();

    // 3. Reject malformed email on checkout
    const badEmailRes = await checkoutPOST(
      new Request("http://localhost:3000/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: prevOrder.id,
          tierId: "pawbridge_complete",
          email: "not-an-email",
        }),
      })
    );
    expect(badEmailRes.status).toBe(400);

    // 4. Allow blank (optional) email on checkout
    const checkoutRes = await checkoutPOST(
      new Request("http://localhost:3000/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: prevOrder.id,
          tierId: "pawbridge_complete",
          email: "",
        }),
      })
    );
    expect(checkoutRes.status).toBe(200);
    const checkoutJson = await checkoutRes.json();
    expect(checkoutJson.checkoutUrl).toContain(`/checkout/mock?orderId=${prevOrder.id}`);

    // 5. Complete mock payment -> unlock 8 HD assets + full letter
    const completeRes = await mockCompletePOST(
      new Request("http://localhost:3000/api/checkout/mock-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: prevOrder.id,
          tierId: "pawbridge_complete",
          email: "barnaby@example.com",
        }),
      })
    );
    expect(completeRes.status).toBe(200);
    const { order: completed } = await completeRes.json();
    expect(completed.status).toBe("completed");
    expect(completed.isUnlocked).toBe(true);
    expect(completed.hdAssets).toHaveLength(8);
    expect(completed.fullText).toContain("Barnaby");

    // 6. Idempotent replay returns same completed order
    const replayRes = await mockCompletePOST(
      new Request("http://localhost:3000/api/checkout/mock-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: prevOrder.id }),
      })
    );
    expect(replayRes.status).toBe(200);
    const { order: replayed } = await replayRes.json();
    expect(replayed.hdAssets).toHaveLength(8);
  });

  it("fulfills AuraDeck order via signed Lemon Squeezy HMAC-SHA256 webhook", async () => {
    const prevRes = await previewPOST(
      new Request("http://localhost:3000/api/orders/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: "auradeck",
          seekerName: "Elena",
          dilemma: "Unsure whether to leave my safe role for an independent studio",
          mood: "At a Crossroads",
          artStyle: "vintage-gold-foil",
          focusArea: "Career & Direction",
        }),
      })
    );
    expect(prevRes.status).toBe(201);
    const { order: auraOrder } = await prevRes.json();
    createdTestOrderIds.push(auraOrder.id);
    expect(auraOrder.cardTitle).toBeTruthy();

    const webhookBody = JSON.stringify({
      meta: {
        event_name: "order_created",
        custom_data: {
          order_id: auraOrder.id,
          tier_id: "auradeck_single",
          brand: "auradeck",
        },
      },
      data: {
        id: "ls_ord_99999",
        attributes: {
          user_email: "elena@example.com",
          total: 499,
          status: "paid",
        },
      },
    });

    // Reject bad signature
    const badRes = await webhookPOST(
      new Request("http://localhost:3000/api/webhooks/lemonsqueezy", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-signature": "bad" },
        body: webhookBody,
      })
    );
    expect(badRes.status).toBe(401);

    // Accept valid HMAC-SHA256 signature
    const validSig = crypto
      .createHmac("sha256", process.env.LEMONSQUEEZY_WEBHOOK_SECRET!)
      .update(webhookBody, "utf8")
      .digest("hex");

    const okRes = await webhookPOST(
      new Request("http://localhost:3000/api/webhooks/lemonsqueezy", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-signature": validSig },
        body: webhookBody,
      })
    );
    expect(okRes.status).toBe(200);
    const saved = await getOrderById(auraOrder.id);
    expect(saved?.status).toBe("completed");
    expect(saved?.hdAssets).toHaveLength(4);
    expect(saved?.fullText).toContain("THE MIRROR");
    expect(saved?.fullText).toContain("THE SHIFT");
    expect(saved?.fullText).toContain("THE GENTLE STEP");
  });

  it("purges expired orders via /api/cron/cleanup while preserving active orders", async () => {
    const expiredId = crypto.randomUUID();
    const expiredOrder: OrderRecord = {
      id: expiredId,
      brand: "pawbridge",
      status: "preview",
      tierId: null,
      amountCents: null,
      currency: "USD",
      customerEmail: null,
      inputPayload: {
        brand: "pawbridge",
        petName: "OldOrder",
        speciesOrBreed: "Cat",
        personalityQuirks: "sleeping on warm laptops",
        favoriteMemory: "",
        artStyle: "sunlit-meadow",
        uploadedPhotos: ["/samples/paw-before.jpg"],
      },
      previewImageUrl: "data:image/jpeg;base64,test",
      previewExcerpt: "Old excerpt",
      fullText: "Old full text",
      hdAssets: [],
      paymentProvider: null,
      externalOrderId: null,
      emailSentAt: null,
      createdAt: new Date(Date.now() - 10 * 86400_000).toISOString(),
      expiresAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
    };
    await createOrder(expiredOrder);
    createdTestOrderIds.push(expiredId);

    // Unauthorized request rejected
    const unauth = await cronCleanupPOST(
      new Request("http://localhost:3000/api/cron/cleanup", { method: "POST" })
    );
    expect(unauth.status).toBe(401);

    // Authorized cleanup purges expired record
    const authRes = await cronCleanupPOST(
      new Request("http://localhost:3000/api/cron/cleanup", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
      })
    );
    expect(authRes.status).toBe(200);
    const cleanupJson = await authRes.json();
    expect(cleanupJson.deletedIds).toContain(expiredId);
    expect(await getOrderById(expiredId)).toBeNull();
  });

  it("records client + server funnel events and serves /api/analytics/summary", async () => {
    const badRes = await analyticsEventPOST(
      new Request("http://localhost:3000/api/analytics/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand: "pawbridge", event: "order_paid", sessionId: "x" }),
      })
    );
    expect(badRes.status).toBe(400);

    const viewRes = await analyticsEventPOST(
      new Request("http://localhost:3000/api/analytics/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: "pawbridge",
          event: "landing_view",
          sessionId: TEST_SESSION_ID,
          source: "instagram",
          campaign: "day1",
        }),
      })
    );
    expect(viewRes.status).toBe(202);

    const wizardRes = await analyticsEventPOST(
      new Request("http://localhost:3000/api/analytics/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: "pawbridge",
          event: "wizard_start",
          sessionId: TEST_SESSION_ID,
          source: "instagram",
        }),
      })
    );
    expect(wizardRes.status).toBe(202);

    const summaryRes = await analyticsSummaryGET(
      new Request("http://localhost:3000/api/analytics/summary?days=7")
    );
    expect(summaryRes.status).toBe(200);
    const summary = await summaryRes.json();

    expect(summary.days).toBe(7);
    expect(summary.pawbridge.landingViews).toBeGreaterThanOrEqual(1);
    expect(summary.pawbridge.wizardStarts).toBeGreaterThanOrEqual(1);
    expect(summary.pawbridge.previewsGenerated).toBeGreaterThanOrEqual(1);
    expect(summary.pawbridge.ordersPaid).toBeGreaterThanOrEqual(1);
    expect(summary.pawbridge.totalRevenueCents).toBeGreaterThanOrEqual(1999);
    expect(summary.auradeck.previewsGenerated).toBeGreaterThanOrEqual(1);
    expect(summary.auradeck.ordersPaid).toBeGreaterThanOrEqual(1);
    expect(summary.auradeck.totalRevenueCents).toBeGreaterThanOrEqual(499);
  });

  it("exposes /api/health readiness booleans without leaking secrets", async () => {
    const res = await healthGET();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe("ok");
    expect(json.mode).toBe("mock");
    expect(typeof json.readyForLive).toBe("boolean");
    expect(typeof json.checks.supabase).toBe("boolean");
    expect(typeof json.checks.creem).toBe("boolean");
    expect(typeof json.checks.lemonsqueezy).toBe("boolean");
  });

  it("verifies Creem webhook signature (401 invalid, 200 checkout.completed fulfillment)", async () => {
    const previewReq = new Request("http://localhost:3000/api/orders/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand: "pawbridge",
        petName: "Milo",
        speciesOrBreed: "Tabby Cat",
        personalityQuirks: "curling up on warm laundry",
        favoriteMemory: "sleeping in the afternoon sunbeam by the window",
        artStyle: "sunlit-meadow",
        uploadedPhotos: ["/samples/paw-before.jpg"],
      }),
    });
    const previewRes = await previewPOST(previewReq);
    expect(previewRes.status).toBe(201);
    const { order: previewOrder } = await previewRes.json();
    createdTestOrderIds.push(previewOrder.id);

    const payloadBody = JSON.stringify({
      id: "evt_creem_01",
      eventType: "checkout.completed",
      object: {
        id: "chk_creem_01",
        request_id: previewOrder.id,
        customer: { email: "milo-buyer@example.com" },
        order: { id: "ord_creem_ext_01", amount: 1499, status: "paid" },
        metadata: {
          order_id: previewOrder.id,
          brand: "pawbridge",
          tier_id: "pawbridge_trio",
        },
      },
    });

    const badSigRes = await creemWebhookPOST(
      new Request("http://localhost:3000/api/webhooks/creem", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "creem-signature": "invalid_sig",
        },
        body: payloadBody,
      })
    );
    expect(badSigRes.status).toBe(401);

    const validSig = crypto
      .createHmac("sha256", process.env.CREEM_WEBHOOK_SECRET!)
      .update(payloadBody, "utf8")
      .digest("hex");

    const okRes = await creemWebhookPOST(
      new Request("http://localhost:3000/api/webhooks/creem", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "creem-signature": validSig,
        },
        body: payloadBody,
      })
    );
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.received).toBe(true);
    expect(okJson.status).toBe("completed");

    const stored = await getOrderById(previewOrder.id);
    expect(stored?.status).toBe("completed");
    expect(stored?.paymentProvider).toBe("creem");
    expect(stored?.externalOrderId).toBe("ord_creem_ext_01");
    expect(stored?.hdAssets.length).toBe(4);
  });
});
