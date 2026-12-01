import { z } from "zod";

export const BrandIdSchema = z.enum(["pawbridge", "auradeck"]);
export type BrandId = z.infer<typeof BrandIdSchema>;

export const OrderStatusSchema = z.enum([
  "preview",
  "pending_payment",
  "paid",
  "generating",
  "completed",
  "failed",
]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const PawBridgeInputSchema = z.object({
  brand: z.literal("pawbridge"),
  petName: z.string().trim().min(1, "Please share your pet's name").max(40),
  speciesOrBreed: z.string().trim().max(60).optional().default("Beloved companion"),
  personalityQuirks: z
    .string()
    .trim()
    .min(4, "Share at least one little quirk or memory")
    .max(400),
  favoriteMemory: z.string().trim().max(400).optional().default(""),
  artStyle: z.string().trim().min(1),
  uploadedPhotos: z
    .array(z.string().min(1))
    .min(1, "Please upload at least 1 photo of your pet")
    .max(3, "You can upload up to 3 photos"),
});

export const AuraDeckInputSchema = z.object({
  brand: z.literal("auradeck"),
  seekerName: z.string().trim().max(40).optional().default(""),
  dilemma: z
    .string()
    .trim()
    .min(6, "Share what's weighing on your mind")
    .max(500),
  mood: z.string().trim().min(1),
  artStyle: z.string().trim().min(1),
  focusArea: z.string().trim().min(1),
});

export const WizardInputSchema = z.discriminatedUnion("brand", [
  PawBridgeInputSchema,
  AuraDeckInputSchema,
]);

export type PawBridgeInput = z.infer<typeof PawBridgeInputSchema>;
export type AuraDeckInput = z.infer<typeof AuraDeckInputSchema>;
export type WizardInput = z.infer<typeof WizardInputSchema>;

export interface GeneratedAsset {
  id: string;
  title: string;
  sceneLabel: string;
  url: string;
  width: number;
  height: number;
  aspectRatio: "1:1" | "9:16" | "2:3";
}

export interface OrderRecord {
  id: string;
  brand: BrandId;
  status: OrderStatus;
  tierId: string | null;
  amountCents: number | null;
  currency: string;
  customerEmail: string | null;
  inputPayload: WizardInput;
  previewImageUrl: string;
  previewExcerpt: string;
  cardTitle?: string;
  fullText: string;
  hdAssets: GeneratedAsset[];
  paymentProvider: "creem" | "lemonsqueezy" | "mock" | null;
  externalOrderId: string | null;
  emailSentAt: string | null;
  createdAt: string;
  expiresAt: string;
}

/**
 * Sanitized order payload returned to the browser.
 * Enforces strict server-side paywall gating: `fullText` and `hdAssets`
 * are NEVER returned while the order is unpaid.
 */
export interface PublicOrderDTO {
  id: string;
  brand: BrandId;
  status: OrderStatus;
  tierId: string | null;
  amountCents: number | null;
  currency: string;
  customerEmail: string | null;
  inputSummary: {
    title: string;
    subtitle: string;
    artStyle: string;
  };
  previewImageUrl: string;
  previewExcerpt: string;
  lockedParagraphCount: number;
  cardTitle?: string;
  isUnlocked: boolean;
  fullText: string | null;
  hdAssets: GeneratedAsset[];
  emailSentAt: string | null;
  createdAt: string;
  expiresAt: string;
}
