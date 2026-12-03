/**
 * Inspects .env.local and process.env for production readiness without printing secret values.
 * Usage: npm run check:live
 */
import { existsSync, readFileSync } from "fs";
import path from "path";

const envPath = path.join(process.cwd(), ".env.local");
const fileEnv = {};

if (existsSync(envPath)) {
  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq > 0) {
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      fileEnv[key] = val;
    }
  }
}

const getVal = (key) => (process.env[key] ?? fileEnv[key] ?? "").trim();

const GROUPS = [
  {
    name: "Core Mode & Dual-Domain Routing",
    items: [
      { key: "APP_MODE", expected: "live" },
      { key: "NEXT_PUBLIC_APP_MODE", expected: "live" },
      { key: "NEXT_PUBLIC_PAWBRIDGE_URL", note: "e.g. https://pawbridge.art" },
      { key: "NEXT_PUBLIC_AURADECK_URL", note: "e.g. https://auradeck.co" },
    ],
  },
  {
    name: "Supabase (Database + Storage + 7-Day Cleanup)",
    items: [
      { key: "NEXT_PUBLIC_SUPABASE_URL" },
      { key: "SUPABASE_SERVICE_ROLE_KEY" },
      { key: "CRON_SECRET" },
    ],
  },
  {
    name: "AI Generation (OpenRouter Alipay Gateway or Fal.ai + Claude / OpenAI)",
    items: [
      { key: "OPENROUTER_API_KEY", orKey: "FAL_KEY" },
      {
        key: "OPENROUTER_API_KEY",
        orKey: "ANTHROPIC_API_KEY",
      },
    ],
  },
  {
    name: "Payments (Creem.io Primary / Lemon Squeezy Fallback)",
    items: [
      { key: "CREEM_API_KEY", orKey: "LEMONSQUEEZY_API_KEY" },
      { key: "CREEM_WEBHOOK_SECRET", orKey: "LEMONSQUEEZY_WEBHOOK_SECRET" },
      {
        key: "CREEM_PRODUCT_PAWBRIDGE_TRIO",
        orKey: "LEMONSQUEEZY_VARIANT_PAWBRIDGE_TRIO",
      },
      {
        key: "CREEM_PRODUCT_PAWBRIDGE_COMPLETE",
        orKey: "LEMONSQUEEZY_VARIANT_PAWBRIDGE_COMPLETE",
      },
    ],
  },
  {
    name: "Email Backup Delivery (Resend)",
    items: [
      { key: "RESEND_API_KEY" },
      { key: "RESEND_FROM_EMAIL", orKey: "RESEND_FROM_EMAIL_PAWBRIDGE" },
    ],
  },
];

let missingCount = 0;
console.log("\n=== Project Echo & Oracle — Production Env Pre-Flight Check ===\n");

for (const group of GROUPS) {
  console.log(`[${group.name}]`);
  for (const item of group.items) {
    const val = getVal(item.key);
    const altVal = item.orKey ? getVal(item.orKey) : "";
    const ok = item.expected ? val === item.expected : Boolean(val || altVal);
    if (!ok) missingCount += 1;

    const status = ok ? "OK     " : "MISSING";
    const extra = item.expected
      ? `(current: ${val || "empty"}, need: "${item.expected}")`
      : item.orKey
      ? `(or ${item.orKey})`
      : item.note
      ? `(${item.note})`
      : "";
    console.log(`  ${status}  ${item.key} ${extra}`.trimEnd());
  }
  console.log("");
}

if (missingCount === 0) {
  console.log("ALL CHECKS PASSED: Ready for live production deployment!\n");
} else {
  console.log(
    `${missingCount} item(s) still need to be configured in Vercel Environment Variables (and .env.local if testing live locally).\nSee DEPLOYMENT_GUIDE.md for step-by-step setup instructions.\n`
  );
}
