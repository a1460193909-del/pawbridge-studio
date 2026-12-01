import { NextResponse } from "next/server";
import { z } from "zod";
import { fulfillPaidOrder } from "@/lib/ai/fulfillment";
import { toPublicOrderDTO } from "@/lib/storage/order-store";
import { isLiveMode } from "@/lib/utils";

const MockCompleteSchema = z.object({
  orderId: z.string().uuid(),
  tierId: z.string().optional(),
  email: z.string().email().optional(),
});

export async function POST(request: Request) {
  if (isLiveMode()) {
    return NextResponse.json(
      { error: "Mock checkout is disabled in live mode." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = MockCompleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid mock checkout payload" }, { status: 400 });
    }

    const completed = await fulfillPaidOrder({
      orderId: parsed.data.orderId,
      tierId: parsed.data.tierId,
      customerEmail: parsed.data.email,
      paymentProvider: "mock",
      externalOrderId: `mock_ls_${Date.now()}`,
    });

    if (!completed) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      order: toPublicOrderDTO(completed),
      redirectUrl: `/order/${completed.id}?unlocked=1`,
    });
  } catch (err) {
    console.error("[api/checkout/mock-complete] Error:", err);
    return NextResponse.json(
      { error: "Mock fulfillment failed" },
      { status: 500 }
    );
  }
}
