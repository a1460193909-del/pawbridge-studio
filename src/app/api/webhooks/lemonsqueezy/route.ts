import { NextResponse } from "next/server";
import { fulfillPaidOrder } from "@/lib/ai/fulfillment";
import { verifyLemonSqueezySignature } from "@/lib/payments/lemonsqueezy";

interface LemonSqueezyWebhookPayload {
  meta?: {
    event_name?: string;
    custom_data?: {
      order_id?: string;
      tier_id?: string;
      brand?: string;
    };
  };
  data?: {
    id?: string;
    attributes?: {
      user_email?: string;
      total?: number;
      status?: string;
    };
  };
}

export async function POST(request: Request) {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET || "";
  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");

  if (!verifyLemonSqueezySignature(rawBody, signature, secret)) {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 401 }
    );
  }

  let payload: LemonSqueezyWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as LemonSqueezyWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const eventName = payload.meta?.event_name;
  const orderId = payload.meta?.custom_data?.order_id;

  if (
    eventName !== "order_created" &&
    eventName !== "subscription_created" &&
    eventName !== "subscription_payment_success"
  ) {
    return NextResponse.json({ received: true, ignored: eventName });
  }

  if (!orderId) {
    return NextResponse.json(
      { error: "Missing custom_data.order_id" },
      { status: 400 }
    );
  }

  try {
    const fulfilled = await fulfillPaidOrder({
      orderId,
      tierId: payload.meta?.custom_data?.tier_id,
      customerEmail: payload.data?.attributes?.user_email,
      paymentProvider: "lemonsqueezy",
      externalOrderId: payload.data?.id ? `ls_${payload.data.id}` : null,
      amountCents: payload.data?.attributes?.total ?? null,
    });

    if (!fulfilled) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      received: true,
      orderId: fulfilled.id,
      status: fulfilled.status,
    });
  } catch (err) {
    console.error("[webhooks/lemonsqueezy] Fulfillment error:", err);
    return NextResponse.json(
      { error: "Fulfillment processing failed" },
      { status: 500 }
    );
  }
}
