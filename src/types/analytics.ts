import { z } from "zod";
import type { BrandId } from "@/types/order";

export const FUNNEL_EVENT_NAMES = [
  "landing_view",
  "wizard_start",
  "wizard_step2",
  "preview_generated",
  "checkout_started",
  "order_paid",
  "poster_exported",
] as const;

export const CLIENT_FUNNEL_EVENTS = [
  "landing_view",
  "wizard_start",
  "wizard_step2",
  "poster_exported",
] as const;

export type FunnelEventName = (typeof FUNNEL_EVENT_NAMES)[number];

export const ClientFunnelEventSchema = z.object({
  brand: z.enum(["pawbridge", "auradeck"]),
  event: z.enum(CLIENT_FUNNEL_EVENTS),
  sessionId: z.string().trim().min(4).max(80),
  source: z.string().trim().max(40).optional().default("direct"),
  campaign: z.string().trim().max(80).optional().default(""),
  orderId: z.string().uuid().optional(),
});

export interface FunnelEventRecord {
  id: string;
  brand: BrandId;
  event: FunnelEventName;
  sessionId: string | null;
  source: string;
  campaign: string | null;
  orderId: string | null;
  tierId: string | null;
  amountCents: number | null;
  createdAt: string;
}

export interface FunnelSourceRow {
  source: string;
  landingViews: number;
  wizardStarts: number;
  previewsGenerated: number;
  ordersPaid: number;
}

export interface BrandFunnelMetrics {
  brand: BrandId;
  landingViews: number;
  wizardStarts: number;
  wizardStep2: number;
  previewsGenerated: number;
  checkoutsStarted: number;
  ordersPaid: number;
  postersExported: number;
  landingToWizardRate: number;
  previewCompletionRate: number;
  previewToCheckoutRate: number;
  checkoutToPaidRate: number;
  overallConversionRate: number;
  totalRevenueCents: number;
  aovCents: number;
  sources: FunnelSourceRow[];
}

export interface FunnelSummaryResponse {
  days: number;
  generatedAt: string;
  pawbridge: BrandFunnelMetrics;
  auradeck: BrandFunnelMetrics;
}
