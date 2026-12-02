import crypto from "crypto";
import os from "os";
import { promises as fs } from "fs";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  BrandFunnelMetrics,
  FunnelEventRecord,
  FunnelSourceRow,
  FunnelSummaryResponse,
} from "@/types/analytics";
import type { BrandId } from "@/types/order";
import { isLiveMode } from "@/lib/utils";

const LOCAL_STORE_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "echo-oracle-data")
  : path.join(process.cwd(), ".local-data");
const LOCAL_EVENTS_FILE = path.join(LOCAL_STORE_DIR, "analytics-events.json");
const MAX_LOCAL_EVENTS = 5000;

let supabaseAdminClient: SupabaseClient | null = null;

function getSupabaseAdmin(): SupabaseClient | null {
  if (!isLiveMode()) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  if (!supabaseAdminClient) {
    supabaseAdminClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return supabaseAdminClient;
}

const SOURCE_ALIASES: Record<string, string> = {
  ig: "instagram",
  instagram: "instagram",
  reels: "instagram",
  manychat: "instagram",
  tt: "tiktok",
  tiktok: "tiktok",
  pin: "pinterest",
  pinterest: "pinterest",
  fb: "facebook",
  facebook: "facebook",
  yt: "youtube",
  youtube: "youtube",
  shorts: "youtube",
  reddit: "reddit",
};

export function normalizeSource(raw?: string | null): string {
  if (!raw || typeof raw !== "string") return "direct";
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 32);
  if (!cleaned) return "direct";
  return SOURCE_ALIASES[cleaned] ?? cleaned;
}

async function readLocalEvents(): Promise<FunnelEventRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_EVENTS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FunnelEventRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalEvents(events: FunnelEventRecord[]): Promise<void> {
  await fs.mkdir(LOCAL_STORE_DIR, { recursive: true });
  const trimmed =
    events.length > MAX_LOCAL_EVENTS
      ? events.slice(events.length - MAX_LOCAL_EVENTS)
      : events;
  await fs.writeFile(LOCAL_EVENTS_FILE, JSON.stringify(trimmed, null, 2), "utf8");
}

function mapRowToEvent(row: Record<string, unknown>): FunnelEventRecord {
  return {
    id: String(row.id),
    brand: row.brand as BrandId,
    event: row.event as FunnelEventRecord["event"],
    sessionId: (row.session_id as string | null) ?? null,
    source: normalizeSource(row.source as string | null),
    campaign: (row.campaign as string | null) ?? null,
    orderId: (row.order_id as string | null) ?? null,
    tierId: (row.tier_id as string | null) ?? null,
    amountCents:
      typeof row.amount_cents === "number" ? row.amount_cents : null,
    createdAt: String(row.created_at),
  };
}

export async function recordFunnelEvent(
  input: Omit<FunnelEventRecord, "id" | "createdAt" | "source"> & {
    source?: string | null;
  }
): Promise<FunnelEventRecord | null> {
  const record: FunnelEventRecord = {
    id: crypto.randomUUID(),
    brand: input.brand,
    event: input.event,
    sessionId: input.sessionId ?? null,
    source: normalizeSource(input.source),
    campaign: input.campaign ? input.campaign.trim().slice(0, 80) : null,
    orderId: input.orderId ?? null,
    tierId: input.tierId ?? null,
    amountCents: input.amountCents ?? null,
    createdAt: new Date().toISOString(),
  };

  try {
    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data, error } = await supabase
        .from("funnel_events")
        .insert({
          id: record.id,
          brand: record.brand,
          event: record.event,
          session_id: record.sessionId,
          source: record.source,
          campaign: record.campaign,
          order_id: record.orderId,
          tier_id: record.tierId,
          amount_cents: record.amountCents,
          created_at: record.createdAt,
        })
        .select("*")
        .single();

      if (error) {
        console.warn("[analytics] Supabase insert failed:", error.message);
        return null;
      }
      return mapRowToEvent(data);
    }

    const existing = await readLocalEvents();
    existing.push(record);
    await writeLocalEvents(existing);
    return record;
  } catch (err) {
    console.warn("[analytics] Failed recording event:", err);
    return null;
  }
}

export async function listFunnelEventsSince(
  sinceIso: string
): Promise<FunnelEventRecord[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("funnel_events")
      .select("*")
      .gte("created_at", sinceIso)
      .order("created_at", { ascending: false })
      .limit(10000);

    if (error) {
      throw new Error(`Supabase listFunnelEventsSince failed: ${error.message}`);
    }
    return (data ?? []).map((row) => mapRowToEvent(row));
  }

  const sinceMs = Date.parse(sinceIso);
  const all = await readLocalEvents();
  return all.filter((ev) => Date.parse(ev.createdAt) >= sinceMs);
}

function pct(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return Math.round((numerator / denominator) * 1000) / 10;
}

function aggregateBrand(
  brand: BrandId,
  events: FunnelEventRecord[]
): BrandFunnelMetrics {
  const scoped = events.filter((e) => e.brand === brand);

  let landingViews = 0;
  let wizardStarts = 0;
  let wizardStep2 = 0;
  let previewsGenerated = 0;
  let checkoutsStarted = 0;
  let ordersPaid = 0;
  let postersExported = 0;
  let totalRevenueCents = 0;

  const sourceMap = new Map<string, FunnelSourceRow>();

  const ensureSource = (source: string): FunnelSourceRow => {
    const key = normalizeSource(source);
    let row = sourceMap.get(key);
    if (!row) {
      row = {
        source: key,
        landingViews: 0,
        wizardStarts: 0,
        previewsGenerated: 0,
        ordersPaid: 0,
      };
      sourceMap.set(key, row);
    }
    return row;
  };

  for (const ev of scoped) {
    const srcRow = ensureSource(ev.source);
    switch (ev.event) {
      case "landing_view":
        landingViews += 1;
        srcRow.landingViews += 1;
        break;
      case "wizard_start":
        wizardStarts += 1;
        srcRow.wizardStarts += 1;
        break;
      case "wizard_step2":
        wizardStep2 += 1;
        break;
      case "preview_generated":
        previewsGenerated += 1;
        srcRow.previewsGenerated += 1;
        break;
      case "checkout_started":
        checkoutsStarted += 1;
        break;
      case "order_paid":
        ordersPaid += 1;
        srcRow.ordersPaid += 1;
        if (typeof ev.amountCents === "number" && ev.amountCents > 0) {
          totalRevenueCents += ev.amountCents;
        }
        break;
      case "poster_exported":
        postersExported += 1;
        break;
    }
  }

  const sources = Array.from(sourceMap.values()).sort((a, b) => {
    const scoreA = a.ordersPaid * 100 + a.previewsGenerated * 10 + a.wizardStarts * 3 + a.landingViews;
    const scoreB = b.ordersPaid * 100 + b.previewsGenerated * 10 + b.wizardStarts * 3 + b.landingViews;
    return scoreB - scoreA;
  });

  return {
    brand,
    landingViews,
    wizardStarts,
    wizardStep2,
    previewsGenerated,
    checkoutsStarted,
    ordersPaid,
    postersExported,
    landingToWizardRate: pct(wizardStarts, landingViews),
    previewCompletionRate: pct(previewsGenerated, wizardStarts),
    previewToCheckoutRate: pct(checkoutsStarted, previewsGenerated),
    checkoutToPaidRate: pct(ordersPaid, checkoutsStarted),
    overallConversionRate: pct(ordersPaid, landingViews),
    totalRevenueCents,
    aovCents: ordersPaid > 0 ? Math.round(totalRevenueCents / ordersPaid) : 0,
    sources,
  };
}

export function summarizeFunnelEvents(
  events: FunnelEventRecord[],
  days: number
): FunnelSummaryResponse {
  return {
    days,
    generatedAt: new Date().toISOString(),
    pawbridge: aggregateBrand("pawbridge", events),
    auradeck: aggregateBrand("auradeck", events),
  };
}
