import os from "os";
import { promises as fs } from "fs";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { OrderRecord, PublicOrderDTO } from "@/types/order";
import { isLiveMode } from "@/lib/utils";

const LOCAL_STORE_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "echo-oracle-data")
  : path.join(process.cwd(), ".local-data");
const LOCAL_STORE_FILE = path.join(LOCAL_STORE_DIR, "orders.json");

const globalOrdersStore = globalThis as typeof globalThis & {
  __echoOracleOrdersCache?: Record<string, OrderRecord>;
};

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

async function readLocalOrders(): Promise<Record<string, OrderRecord>> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Record<string, OrderRecord>;
    globalOrdersStore.__echoOracleOrdersCache = parsed;
    return parsed;
  } catch {
    return globalOrdersStore.__echoOracleOrdersCache ?? {};
  }
}

async function writeLocalOrders(data: Record<string, OrderRecord>): Promise<void> {
  globalOrdersStore.__echoOracleOrdersCache = data;
  try {
    await fs.mkdir(LOCAL_STORE_DIR, { recursive: true });
    await fs.writeFile(LOCAL_STORE_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.warn("[order-store] Failed writing local orders file:", err);
  }
}

function mapRowToOrder(row: Record<string, unknown>): OrderRecord {
  return {
    id: String(row.id),
    brand: row.brand as OrderRecord["brand"],
    status: row.status as OrderRecord["status"],
    tierId: (row.tier_id as string | null) ?? null,
    amountCents: (row.amount_cents as number | null) ?? null,
    currency: String(row.currency ?? "USD"),
    customerEmail: (row.customer_email as string | null) ?? null,
    inputPayload: row.input_payload as OrderRecord["inputPayload"],
    previewImageUrl: String(row.preview_image_url),
    previewExcerpt: String(row.preview_excerpt),
    cardTitle: (row.card_title as string | undefined) ?? undefined,
    fullText: String(row.full_text),
    hdAssets: (row.hd_assets as OrderRecord["hdAssets"]) ?? [],
    paymentProvider: (row.payment_provider as OrderRecord["paymentProvider"]) ?? null,
    externalOrderId: (row.external_order_id as string | null) ?? null,
    emailSentAt: (row.email_sent_at as string | null) ?? null,
    createdAt: String(row.created_at),
    expiresAt: String(row.expires_at),
  };
}

export async function createOrder(order: OrderRecord): Promise<OrderRecord> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .insert({
        id: order.id,
        brand: order.brand,
        status: order.status,
        tier_id: order.tierId,
        amount_cents: order.amountCents,
        currency: order.currency,
        customer_email: order.customerEmail,
        input_payload: order.inputPayload,
        preview_image_url: order.previewImageUrl,
        preview_excerpt: order.previewExcerpt,
        card_title: order.cardTitle ?? null,
        full_text: order.fullText,
        hd_assets: order.hdAssets,
        payment_provider: order.paymentProvider,
        external_order_id: order.externalOrderId,
        email_sent_at: order.emailSentAt,
        created_at: order.createdAt,
        expires_at: order.expiresAt,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Supabase createOrder failed: ${error.message}`);
    }
    return mapRowToOrder(data);
  }

  const all = await readLocalOrders();
  all[order.id] = order;
  await writeLocalOrders(all);
  return order;
}

export async function getOrderById(id: string): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      throw new Error(`Supabase getOrderById failed: ${error.message}`);
    }
    return data ? mapRowToOrder(data) : null;
  }

  const all = await readLocalOrders();
  return all[id] ?? null;
}

export async function updateOrder(
  id: string,
  patch: Partial<OrderRecord>
): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const dbPatch: Record<string, unknown> = {};
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.tierId !== undefined) dbPatch.tier_id = patch.tierId;
    if (patch.amountCents !== undefined) dbPatch.amount_cents = patch.amountCents;
    if (patch.customerEmail !== undefined) dbPatch.customer_email = patch.customerEmail;
    if (patch.hdAssets !== undefined) dbPatch.hd_assets = patch.hdAssets;
    if (patch.paymentProvider !== undefined) dbPatch.payment_provider = patch.paymentProvider;
    if (patch.externalOrderId !== undefined) dbPatch.external_order_id = patch.externalOrderId;
    if (patch.emailSentAt !== undefined) dbPatch.email_sent_at = patch.emailSentAt;
    if (patch.fullText !== undefined) dbPatch.full_text = patch.fullText;

    const { data, error } = await supabase
      .from("orders")
      .update(dbPatch)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      throw new Error(`Supabase updateOrder failed: ${error.message}`);
    }
    return data ? mapRowToOrder(data) : null;
  }

  const all = await readLocalOrders();
  const existing = all[id];
  if (!existing) return null;
  const updated: OrderRecord = { ...existing, ...patch };
  all[id] = updated;
  await writeLocalOrders(all);
  return updated;
}

export async function purgeExpiredOrders(nowIso = new Date().toISOString()): Promise<{
  deletedCount: number;
  deletedIds: string[];
}> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data: expiredRows, error: fetchError } = await supabase
      .from("orders")
      .select("id")
      .lt("expires_at", nowIso);

    if (fetchError) {
      throw new Error(`Supabase cleanup query failed: ${fetchError.message}`);
    }
    const ids = (expiredRows ?? []).map((r) => String(r.id));
    if (ids.length === 0) return { deletedCount: 0, deletedIds: [] };

    // Remove storage artifacts for expired orders
    for (const orderId of ids) {
      for (const bucket of ["user-uploads", "generated-assets"]) {
        const { data: files } = await supabase.storage.from(bucket).list(orderId);
        if (files && files.length > 0) {
          const paths = files.map((f) => `${orderId}/${f.name}`);
          await supabase.storage.from(bucket).remove(paths);
        }
      }
    }

    const { error: deleteError } = await supabase
      .from("orders")
      .delete()
      .in("id", ids);

    if (deleteError) {
      throw new Error(`Supabase cleanup delete failed: ${deleteError.message}`);
    }
    return { deletedCount: ids.length, deletedIds: ids };
  }

  const all = await readLocalOrders();
  const nowMs = Date.parse(nowIso);
  const deletedIds: string[] = [];
  for (const [id, record] of Object.entries(all)) {
    if (Date.parse(record.expiresAt) < nowMs) {
      deletedIds.push(id);
      delete all[id];
    }
  }
  if (deletedIds.length > 0) {
    await writeLocalOrders(all);
  }
  return { deletedCount: deletedIds.length, deletedIds };
}

/**
 * Strictly strips paywalled full text and HD assets unless the order is paid/completed.
 */
export function toPublicOrderDTO(order: OrderRecord): PublicOrderDTO {
  const isUnlocked =
    order.status === "paid" ||
    order.status === "generating" ||
    order.status === "completed";

  const paragraphs = order.fullText
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const inputSummary =
    order.inputPayload.brand === "pawbridge"
      ? {
          title: order.inputPayload.petName,
          subtitle: order.inputPayload.speciesOrBreed || "Beloved Companion",
          artStyle: order.inputPayload.artStyle,
        }
      : {
          title: order.cardTitle || "Your Custom Oracle Card",
          subtitle: order.inputPayload.mood,
          artStyle: order.inputPayload.artStyle,
        };

  return {
    id: order.id,
    brand: order.brand,
    status: order.status,
    tierId: order.tierId,
    amountCents: order.amountCents,
    currency: order.currency,
    customerEmail: order.customerEmail,
    inputSummary,
    previewImageUrl: order.previewImageUrl,
    previewExcerpt: order.previewExcerpt,
    lockedParagraphCount: Math.max(1, paragraphs.length - 1),
    cardTitle: order.cardTitle,
    isUnlocked,
    fullText: isUnlocked ? order.fullText : null,
    hdAssets: isUnlocked ? order.hdAssets : [],
    emailSentAt: order.emailSentAt,
    createdAt: order.createdAt,
    expiresAt: order.expiresAt,
  };
}
