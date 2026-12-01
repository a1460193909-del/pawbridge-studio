import { NextResponse } from "next/server";
import { recordFunnelEvent } from "@/lib/analytics/funnel-store";
import { ClientFunnelEventSchema } from "@/types/analytics";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ClientFunnelEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid funnel event payload" },
        { status: 400 }
      );
    }

    const { brand, event, sessionId, source, campaign, orderId } = parsed.data;
    await recordFunnelEvent({
      brand,
      event,
      sessionId,
      source,
      campaign: campaign || null,
      orderId: orderId ?? null,
      tierId: null,
      amountCents: null,
    });

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch {
    return NextResponse.json(
      { error: "Unable to record funnel event" },
      { status: 400 }
    );
  }
}
