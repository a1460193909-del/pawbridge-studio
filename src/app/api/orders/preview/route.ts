import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { WizardInputSchema, type OrderRecord } from "@/types/order";
import { generateEmpatheticText } from "@/lib/ai/text-provider";
import { generateWatermarkedPreviewImage } from "@/lib/ai/image-provider";
import {
  buildModerationPromptText,
  ensureAndDebitCreemPreviewCredit,
  moderatePromptWithCreem,
} from "@/lib/payments/creem";
import { createOrder, toPublicOrderDTO } from "@/lib/storage/order-store";
import { recordFunnelEvent } from "@/lib/analytics/funnel-store";

const OptionalAnalyticsSchema = z
  .object({
    sessionId: z.string().trim().max(80).optional(),
    source: z.string().trim().max(40).optional(),
    campaign: z.string().trim().max(80).optional(),
  })
  .optional();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = WizardInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid creation input",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const orderId = crypto.randomUUID();
    const moderation = await moderatePromptWithCreem({
      prompt: buildModerationPromptText(input),
      externalId: orderId,
    });

    if (!moderation.allowed) {
      return NextResponse.json(
        {
          error:
            "Your submission could not be processed because it violates our Acceptable Use & Content Safety Policy (illegal, abusive, and sexual/NSFW content is prohibited).",
        },
        { status: 400 }
      );
    }

    if (moderation.provider === "creem" && moderation.moderationId) {
      await ensureAndDebitCreemPreviewCredit({
        orderId,
        moderationId: moderation.moderationId,
      });
    }

    const textResult = await generateEmpatheticText(input);
    const { previewImageUrl } = await generateWatermarkedPreviewImage(
      input,
      textResult.cardTitle
    );

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const order: OrderRecord = {
      id: orderId,
      brand: input.brand,
      status: "preview",
      tierId: null,
      amountCents: null,
      currency: "USD",
      customerEmail: null,
      inputPayload: input,
      previewImageUrl,
      previewExcerpt: textResult.previewExcerpt,
      cardTitle: textResult.cardTitle,
      fullText: textResult.fullText,
      hdAssets: [],
      paymentProvider: null,
      externalOrderId: null,
      emailSentAt: null,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    await createOrder(order);

    const analyticsMeta = OptionalAnalyticsSchema.safeParse(
      (body as { analytics?: unknown })?.analytics
    );
    const meta = analyticsMeta.success ? analyticsMeta.data : undefined;

    await recordFunnelEvent({
      brand: order.brand,
      event: "preview_generated",
      sessionId: meta?.sessionId ?? null,
      source: meta?.source ?? "direct",
      campaign: meta?.campaign || null,
      orderId: order.id,
      tierId: null,
      amountCents: null,
    });

    return NextResponse.json(
      {
        order: toPublicOrderDTO(order),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[api/orders/preview] Error:", err);
    return NextResponse.json(
      { error: "Unable to generate preview right now. Please try again." },
      { status: 500 }
    );
  }
}
