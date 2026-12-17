import { after, NextResponse } from "next/server";
import { verifyCreemSignature } from "@/lib/payments/creem";
import { fulfillPaidOrder } from "@/lib/ai/fulfillment";
import { getOrderById, updateOrder } from "@/lib/storage/order-store";
import { isLiveMode } from "@/lib/utils";

export const runtime = "nodejs";
export const maxDuration = 60;

const FULFILLABLE_EVENTS = new Set([
  "checkout.completed",
  "subscription.paid",
  "subscription.active",
]);

interface CreemWebhookPayload {
  id?: string;
  eventType?: string;
  event_type?: string;
  object?: {
    id?: string;
    request_id?: string;
    amount?: number;
    customer?: {
      id?: string;
      email?: string;
    };
    order?: {
      id?: string;
      amount?: number;
      status?: string;
    };
    metadata?: {
      order_id?: string;
      orderId?: string;
      tier_id?: string;
      tierId?: string;
    };
  };
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("creem-signature") ?? "";
    const secret = process.env.CREEM_WEBHOOK_SECRET;

    if (isLiveMode() || Boolean(secret)) {
      if (!secret || !verifyCreemSignature(rawBody, signature, secret)) {
        return NextResponse.json(
          { error: "Invalid webhook signature" },
          { status: 401 }
        );
      }
    }

    const payload = JSON.parse(rawBody) as CreemWebhookPayload;
    const eventType = payload.eventType ?? payload.event_type ?? "";

    if (!FULFILLABLE_EVENTS.has(eventType)) {
      return NextResponse.json({ received: true, ignored: eventType });
    }

    const obj = payload.object ?? {};
    const orderId =
      obj.metadata?.order_id ?? obj.metadata?.orderId ?? obj.request_id;
    const tierId = obj.metadata?.tier_id ?? obj.metadata?.tierId ?? null;
    const customerEmail = obj.customer?.email ?? null;
    const creemCustomerId = obj.customer?.id ?? null;
    const externalOrderId = obj.order?.id ?? obj.id ?? payload.id ?? null;
    const amountCents =
      typeof obj.order?.amount === "number"
        ? obj.order.amount
        : typeof obj.amount === "number"
          ? obj.amount
          : null;

    if (!orderId) {
      return NextResponse.json(
        { error: "Missing order_id in webhook payload" },
        { status: 400 }
      );
    }

    const fulfillmentParams = {
      orderId,
      tierId,
      customerEmail,
      creemCustomerId,
      paymentProvider: "creem" as const,
      externalOrderId,
      amountCents,
    };

    if (isLiveMode()) {
      const existing = await getOrderById(orderId);
      if (!existing) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }
      if (existing.status === "completed" && existing.hdAssets.length > 0) {
        return NextResponse.json({ received: true, status: "completed" });
      }

      // Immediately persist paid status so the delivery page unlocks and polls smoothly
      if (existing.status !== "generating") {
        await updateOrder(existing.id, {
          status: "paid",
          tierId: tierId ?? existing.tierId,
          amountCents: amountCents ?? existing.amountCents,
          customerEmail: customerEmail ?? existing.customerEmail,
          paymentProvider: "creem",
          externalOrderId: externalOrderId ?? existing.externalOrderId,
        });
      }

      try {
        after(async () => {
          try {
            await fulfillPaidOrder(fulfillmentParams);
          } catch (bgErr) {
            console.error("[/api/webhooks/creem] Background fulfillment failed:", bgErr);
          }
        });
        return NextResponse.json({
          received: true,
          status: "paid",
        });
      } catch {
        // Fallback for non-request test contexts where next/server after() is unavailable
      }
    }

    const result = await fulfillPaidOrder(fulfillmentParams);

    return NextResponse.json({
      received: true,
      status: result?.status ?? "completed",
    });
  } catch (err) {
    console.error("[/api/webhooks/creem] Error:", err);
    const message = err instanceof Error ? err.message : "Webhook error";
    const statusCode = message === "Order not found" ? 404 : 500;
    return NextResponse.json({ error: message }, { status: statusCode });
  }
}
