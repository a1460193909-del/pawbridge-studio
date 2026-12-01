import { NextResponse } from "next/server";
import { z } from "zod";
import { getTierById } from "@/config/brands";
import { createCheckoutSession } from "@/lib/payments/lemonsqueezy";
import { getOrderById, updateOrder } from "@/lib/storage/order-store";
import { recordFunnelEvent } from "@/lib/analytics/funnel-store";

const CheckoutRequestSchema = z.object({
  orderId: z.string().uuid("Invalid order ID"),
  tierId: z.string().min(1),
  email: z
    .union([
      z.string().trim().email("Please enter a valid email address"),
      z.literal(""),
    ])
    .optional()
    .default(""),
  analytics: z
    .object({
      sessionId: z.string().trim().max(80).optional(),
      source: z.string().trim().max(40).optional(),
      campaign: z.string().trim().max(80).optional(),
    })
    .optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CheckoutRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your email and selected package.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { orderId, tierId, email, analytics } = parsed.data;
    const order = await getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const tier = getTierById(order.brand, tierId);
    if (!tier) {
      return NextResponse.json({ error: "Invalid pricing tier" }, { status: 400 });
    }

    const normalizedEmail = email?.trim() || null;

    await updateOrder(order.id, {
      status: order.status === "completed" ? "completed" : "pending_payment",
      tierId: tier.id,
      amountCents: tier.priceCents,
      customerEmail: normalizedEmail,
    });

    await recordFunnelEvent({
      brand: order.brand,
      event: "checkout_started",
      sessionId: analytics?.sessionId ?? null,
      source: analytics?.source ?? "direct",
      campaign: analytics?.campaign || null,
      orderId: order.id,
      tierId: tier.id,
      amountCents: tier.priceCents,
    });

    const session = await createCheckoutSession({
      orderId: order.id,
      brand: order.brand,
      tier,
      customerEmail: normalizedEmail,
    });

    return NextResponse.json({
      checkoutUrl: session.checkoutUrl,
      provider: session.provider,
    });
  } catch (err) {
    console.error("[api/checkout] Error:", err);
    return NextResponse.json(
      { error: "Unable to initiate checkout. Please try again." },
      { status: 500 }
    );
  }
}
