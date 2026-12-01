import { NextResponse } from "next/server";
import { getOrderById, toPublicOrderDTO } from "@/lib/storage/order-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const order = await getOrderById(id);

    if (!order) {
      return NextResponse.json(
        { error: "Order not found or expired after 7 days." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      order: toPublicOrderDTO(order),
    });
  } catch (err) {
    console.error("[api/orders/[id]] Error:", err);
    return NextResponse.json(
      { error: "Failed to load order." },
      { status: 500 }
    );
  }
}
