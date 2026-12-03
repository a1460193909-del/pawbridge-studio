import { NextResponse } from "next/server";
import { isLiveMode } from "@/lib/utils";

export async function GET() {
  const checks = {
    supabase: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.SUPABASE_SERVICE_ROLE_KEY
    ),
    fal: Boolean(process.env.FAL_KEY || process.env.OPENROUTER_API_KEY),
    llm: Boolean(
      process.env.ANTHROPIC_API_KEY ||
        process.env.OPENAI_API_KEY ||
        process.env.OPENROUTER_API_KEY
    ),
    openrouter: Boolean(process.env.OPENROUTER_API_KEY),
    creem: Boolean(
      process.env.CREEM_API_KEY &&
        process.env.CREEM_WEBHOOK_SECRET &&
        process.env.CREEM_PRODUCT_PAWBRIDGE_TRIO &&
        process.env.CREEM_PRODUCT_PAWBRIDGE_COMPLETE
    ),
    lemonsqueezy: Boolean(
      process.env.LEMONSQUEEZY_API_KEY &&
        process.env.LEMONSQUEEZY_STORE_ID &&
        process.env.LEMONSQUEEZY_WEBHOOK_SECRET &&
        process.env.LEMONSQUEEZY_VARIANT_PAWBRIDGE_TRIO &&
        process.env.LEMONSQUEEZY_VARIANT_PAWBRIDGE_COMPLETE &&
        process.env.LEMONSQUEEZY_VARIANT_AURADECK_SINGLE &&
        process.env.LEMONSQUEEZY_VARIANT_AURADECK_UNLIMITED
    ),
    resend: Boolean(process.env.RESEND_API_KEY),
    cronSecret: Boolean(process.env.CRON_SECRET),
  };

  const paymentReady = checks.creem || checks.lemonsqueezy;
  const readyForLive =
    checks.supabase &&
    checks.fal &&
    checks.llm &&
    paymentReady &&
    checks.resend &&
    checks.cronSecret;

  return NextResponse.json(
    {
      status: "ok",
      mode: isLiveMode() ? "live" : "mock",
      dualDomainConfigured: Boolean(
        process.env.NEXT_PUBLIC_PAWBRIDGE_URL &&
          process.env.NEXT_PUBLIC_AURADECK_URL
      ),
      checks,
      readyForLive,
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    }
  );
}
