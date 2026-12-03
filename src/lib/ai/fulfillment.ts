import { getTierById } from "@/config/brands";
import { generateHdAssetPack } from "@/lib/ai/image-provider";
import { sendDeliveryEmail } from "@/lib/email/resend";
import {
  buildModerationPromptText,
  debitCreemGenerationCredits,
  moderatePromptWithCreem,
} from "@/lib/payments/creem";
import { getOrderById, updateOrder } from "@/lib/storage/order-store";
import { recordFunnelEvent } from "@/lib/analytics/funnel-store";
import type { OrderRecord } from "@/types/order";

export interface FulfillmentParams {
  orderId: string;
  tierId?: string | null;
  customerEmail?: string | null;
  creemCustomerId?: string | null;
  paymentProvider: "creem" | "lemonsqueezy" | "mock";
  externalOrderId?: string | null;
  amountCents?: number | null;
}

/**
 * Idempotently transitions a paid order through HD generation and backup email delivery.
 */
export async function fulfillPaidOrder(
  params: FulfillmentParams
): Promise<OrderRecord | null> {
  const existing = await getOrderById(params.orderId);
  if (!existing) return null;

  // Idempotency guard: if already completed, return immediately
  if (existing.status === "completed" && existing.hdAssets.length > 0) {
    return existing;
  }

  const effectiveTierId = params.tierId || existing.tierId || "";
  const tier = getTierById(existing.brand, effectiveTierId);
  const assetCount = tier?.assetCount ?? (existing.brand === "pawbridge" ? 8 : 4);
  const customerEmail = params.customerEmail || existing.customerEmail;

  await updateOrder(existing.id, {
    status: "generating",
    tierId: tier?.id ?? existing.tierId,
    amountCents: params.amountCents ?? tier?.priceCents ?? existing.amountCents,
    customerEmail: customerEmail ?? null,
    paymentProvider: params.paymentProvider,
    externalOrderId: params.externalOrderId ?? existing.externalOrderId,
  });

  try {
    const moderation = await moderatePromptWithCreem({
      prompt: buildModerationPromptText(existing.inputPayload),
      externalId: `fulfill_${existing.id}`,
    });

    if (!moderation.allowed) {
      await updateOrder(existing.id, { status: "failed" });
      throw new Error(
        moderation.reason ||
          "Content blocked by Acceptable Use & Moderation Policy"
      );
    }

    if (
      params.paymentProvider === "creem" &&
      params.creemCustomerId &&
      moderation.moderationId
    ) {
      await debitCreemGenerationCredits({
        customerId: params.creemCustomerId,
        amount: assetCount,
        reference: existing.id,
        moderationId: moderation.moderationId,
      });
    }

    const hdAssets = await generateHdAssetPack(
      existing.inputPayload,
      assetCount,
      existing.cardTitle,
      existing.id
    );

    const completed = await updateOrder(existing.id, {
      status: "completed",
      hdAssets,
    });

    await recordFunnelEvent({
      brand: existing.brand,
      event: "order_paid",
      sessionId: null,
      source: "direct",
      campaign: null,
      orderId: existing.id,
      tierId: completed?.tierId ?? tier?.id ?? null,
      amountCents:
        completed?.amountCents ?? params.amountCents ?? tier?.priceCents ?? null,
    });

    if (completed && customerEmail) {
      const sent = await sendDeliveryEmail(completed);
      if (sent.ok) {
        return updateOrder(existing.id, {
          emailSentAt: new Date().toISOString(),
        });
      }
    }

    return completed;
  } catch (err) {
    console.error("[fulfillment] Failed generating HD pack:", err);
    await updateOrder(existing.id, { status: "failed" });
    throw err;
  }
}
