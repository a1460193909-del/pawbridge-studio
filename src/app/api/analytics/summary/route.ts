import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  listFunnelEventsSince,
  summarizeFunnelEvents,
} from "@/lib/analytics/funnel-store";
import { isLiveMode } from "@/lib/utils";

function timingSafeMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  const url = new URL(request.url);

  if (isLiveMode()) {
    const expected =
      process.env.ANALYTICS_SECRET || process.env.CRON_SECRET || "";
    const authHeader = request.headers.get("authorization") || "";
    const bearer = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";
    const queryKey = (url.searchParams.get("key") || "").trim();
    const candidate = bearer || queryKey;

    if (!expected || !candidate || !timingSafeMatch(candidate, expected)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const rawDays = Number(url.searchParams.get("days") ?? "7");
  const days = Number.isFinite(rawDays)
    ? Math.max(1, Math.min(90, Math.floor(rawDays)))
    : 7;

  try {
    const sinceIso = new Date(
      Date.now() - days * 24 * 60 * 60 * 1000
    ).toISOString();
    const events = await listFunnelEventsSince(sinceIso);
    const summary = summarizeFunnelEvents(events, days);
    return NextResponse.json(summary, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("[api/analytics/summary] Error:", err);
    return NextResponse.json(
      { error: "Unable to load funnel summary" },
      { status: 500 }
    );
  }
}
