import { NextResponse } from "next/server";
import { purgeExpiredOrders } from "@/lib/storage/order-store";

export async function POST(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await purgeExpiredOrders();
    return NextResponse.json({
      ok: true,
      ...result,
      executedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[api/cron/cleanup] Error:", err);
    return NextResponse.json({ error: "Cleanup failed" }, { status: 500 });
  }
}
