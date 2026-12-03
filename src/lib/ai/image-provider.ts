import { fal } from "@fal-ai/client";
import { createClient } from "@supabase/supabase-js";
import type { BrandId, GeneratedAsset, WizardInput } from "@/types/order";
import { getAppUrl, isLiveMode } from "@/lib/utils";
import {
  PAWBRIDGE_SCENE_SPECS,
  buildAuraDeckImagePrompt,
  buildPawBridgeImagePrompt,
} from "@/lib/ai/prompts";
import { createWatermarkedPreview } from "@/lib/ai/watermark";

const MOCK_PAW_SAMPLES = [
  { url: "/samples/paw-after-1.jpg", title: "Sunlit Wildflower Meadow", sceneLabel: "Golden Hour Meadow" },
  { url: "/samples/paw-after-2.jpg", title: "Rainbow Bridge Cloud Sanctuary", sceneLabel: "Cloud Sanctuary" },
  { url: "/samples/paw-after-3.jpg", title: "Golden Hour Garden Path", sceneLabel: "Warm Nostalgia" },
  { url: "/samples/paw-after-4.jpg", title: "Twilight Firefly Keepsake", sceneLabel: "Starlit Peace" },
  { url: "/samples/paw-after-1.jpg", title: "Afternoon Window Sunbeam", sceneLabel: "Cozy Warmth" },
  { url: "/samples/paw-after-2.jpg", title: "Spring Blossom Breeze", sceneLabel: "Gentle Spring" },
  { url: "/samples/paw-after-3.jpg", title: "Still Lake Sunrise", sceneLabel: "Morning Serenity" },
  { url: "/samples/paw-after-4.jpg", title: "Across the Rainbow Bridge", sceneLabel: "Reunion Light" },
];

const MOCK_AURA_SAMPLES = [
  { url: "/samples/aura-after-1.jpg", title: "Master Oracle Card · Edition I", sceneLabel: "Vintage Gold Foil" },
  { url: "/samples/aura-after-2.jpg", title: "Celestial Sanctuary Wallpaper", sceneLabel: "Lock-Screen Variant" },
  { url: "/samples/aura-after-3.jpg", title: "Botanical Night Edition", sceneLabel: "Reflective Alternate" },
  { url: "/samples/aura-after-1.jpg", title: "Story Keepsake Frame", sceneLabel: "Social Share Cut" },
];

function extractFalImageUrl(result: unknown): string | null {
  if (!result || typeof result !== "object") return null;
  const r = result as { data?: { images?: Array<{ url?: string }> }; images?: Array<{ url?: string }> };
  return r.data?.images?.[0]?.url ?? r.images?.[0]?.url ?? null;
}

async function generateFalSingleImage(
  prompt: string,
  referenceImageUrl?: string
): Promise<string | null> {
  if (!process.env.FAL_KEY) return null;
  fal.config({ credentials: process.env.FAL_KEY });

  try {
    if (referenceImageUrl) {
      // Flux Kontext / Redux identity-preserving pipeline for pet coat & marking consistency
      const result = await fal.subscribe("fal-ai/flux-pro/kontext", {
        input: {
          prompt,
          image_url: referenceImageUrl,
          output_format: "jpeg",
        },
      });
      return extractFalImageUrl(result);
    }

    const result = await fal.subscribe("fal-ai/flux/dev", {
      input: {
        prompt,
        image_size: "square_hd",
        num_inference_steps: 28,
        output_format: "jpeg",
      },
    });
    return extractFalImageUrl(result);
  } catch (err) {
    console.error("[image-provider] Fal.ai generation failed:", err);
    return null;
  }
}

/**
 * Extracts a generated image URL or data URI from either OpenRouter's
 * `/api/v1/images` response (`data[0].url` / `b64_json`) or multimodal chat completion.
 */
export function extractOpenRouterImageUrl(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const payload = data as {
    data?: Array<{
      url?: string;
      b64_json?: string;
    }>;
    choices?: Array<{
      message?: {
        images?: Array<{
          url?: string;
          image_url?: { url?: string };
        }>;
        content?:
          | string
          | Array<{
              type?: string;
              image_url?: { url?: string };
            }>;
      };
    }>;
  };

  const firstDataItem = payload.data?.[0];
  if (firstDataItem?.url) return firstDataItem.url;
  if (firstDataItem?.b64_json) {
    const mime = firstDataItem.b64_json.startsWith("iVBOR")
      ? "image/png"
      : "image/jpeg";
    return `data:${mime};base64,${firstDataItem.b64_json}`;
  }

  const msg = payload.choices?.[0]?.message;
  if (!msg) return null;

  const firstImage = msg.images?.[0];
  if (firstImage?.image_url?.url) return firstImage.image_url.url;
  if (firstImage?.url) return firstImage.url;

  if (Array.isArray(msg.content)) {
    const part = msg.content.find(
      (item) => item?.type === "image_url" && Boolean(item.image_url?.url)
    );
    if (part?.image_url?.url) return part.image_url.url;
  }

  return null;
}

function normalizeReferenceUrl(ref: string, brand: BrandId): string {
  if (
    ref.startsWith("data:image/") ||
    ref.startsWith("http://") ||
    ref.startsWith("https://")
  ) {
    return ref;
  }
  const base = getAppUrl(brand);
  const origin =
    base !== "http://localhost:3000"
      ? base
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : base;
  return `${origin}/${ref.replace(/^\/+/, "")}`;
}

async function generateOpenRouterSingleImage(
  prompt: string,
  brand: BrandId,
  referenceImageUrl?: string
): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;

  const model =
    process.env.OPENROUTER_IMAGE_MODEL || "black-forest-labs/flux.2-pro";
  const isChatImageModel =
    model.startsWith("google/") || model.startsWith("openai/");

  try {
    const headers = {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://www.pawbridgeart.com",
      "X-Title": "PawBridge",
    };

    const response = isChatImageModel
      ? await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers,
          body: JSON.stringify({
            model,
            modalities: ["image", "text"],
            messages: [
              {
                role: "user",
                content: referenceImageUrl
                  ? [
                      { type: "text", text: prompt },
                      {
                        type: "image_url",
                        image_url: {
                          url: normalizeReferenceUrl(referenceImageUrl, brand),
                        },
                      },
                    ]
                  : prompt,
              },
            ],
          }),
        })
      : await fetch("https://openrouter.ai/api/v1/images", {
          method: "POST",
          headers,
          body: JSON.stringify({
            model,
            prompt,
            aspect_ratio: "1:1",
            output_format: "jpeg",
            ...(referenceImageUrl
              ? {
                  input_references: [
                    { image_url: normalizeReferenceUrl(referenceImageUrl, brand) },
                  ],
                }
              : {}),
          }),
        });

    if (!response.ok) {
      const errText = await response.text();
      console.error(
        "[image-provider] OpenRouter HTTP error:",
        response.status,
        errText
      );
      return null;
    }

    const data = await response.json();
    return extractOpenRouterImageUrl(data);
  } catch (err) {
    console.error("[image-provider] OpenRouter generation failed:", err);
    return null;
  }
}

async function generateLiveSingleImage(
  prompt: string,
  brand: BrandId,
  referenceImageUrl?: string
): Promise<string | null> {
  if (process.env.FAL_KEY) {
    const falUrl = await generateFalSingleImage(prompt, referenceImageUrl);
    if (falUrl) return falUrl;
  }
  if (process.env.OPENROUTER_API_KEY) {
    return generateOpenRouterSingleImage(prompt, brand, referenceImageUrl);
  }
  return null;
}

async function uploadGeneratedImageIfPossible(
  imageUrl: string,
  orderId: string | undefined,
  assetId: string
): Promise<string> {
  if (!orderId || !imageUrl.startsWith("data:image/") || !isLiveMode()) {
    return imageUrl;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return imageUrl;

  const match = imageUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return imageUrl;

  const [, mimeType, base64Data] = match;
  const rawExt = mimeType.split("/")[1] || "png";
  const ext = rawExt === "jpeg" ? "jpg" : rawExt.replace(/[^a-z0-9]/gi, "");
  const objectPath = `${orderId}/${assetId}.${ext}`;

  try {
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const buffer = Buffer.from(base64Data, "base64");
    const { error } = await supabase.storage
      .from("generated-assets")
      .upload(objectPath, buffer, {
        contentType: mimeType,
        upsert: true,
      });

    if (error) {
      console.warn("[image-provider] Supabase Storage upload failed:", error.message);
      return imageUrl;
    }

    const { data } = supabase.storage
      .from("generated-assets")
      .getPublicUrl(objectPath);
    return data?.publicUrl || imageUrl;
  } catch (err) {
    console.warn("[image-provider] Failed uploading image to Supabase:", err);
    return imageUrl;
  }
}

function getMockPreviewSource(input: WizardInput): string {
  if (input.brand === "pawbridge") {
    const idx =
      input.artStyle === "cloud-sanctuary"
        ? 1
        : input.artStyle === "golden-hour-film"
        ? 2
        : input.artStyle === "watercolor-storybook"
        ? 3
        : 0;
    return MOCK_PAW_SAMPLES[idx].url;
  }

  const idx =
    input.artStyle === "celestial-art-nouveau"
      ? 1
      : input.artStyle === "botanical-ink" || input.artStyle === "ethereal-watercolor"
      ? 2
      : 0;
  return MOCK_AURA_SAMPLES[idx].url;
}

/**
 * Generates 1 low-res server-watermarked preview image for the free Lead-Magnet step.
 */
export async function generateWatermarkedPreviewImage(
  input: WizardInput,
  cardTitle = "The Still Water Lotus"
): Promise<{ previewImageUrl: string; baseSourceUrl: string }> {
  let baseSource = getMockPreviewSource(input);

  const hasLiveImageProvider = Boolean(
    process.env.FAL_KEY || process.env.OPENROUTER_API_KEY
  );

  if (isLiveMode() && hasLiveImageProvider) {
    const prompt =
      input.brand === "pawbridge"
        ? buildPawBridgeImagePrompt(input, PAWBRIDGE_SCENE_SPECS[0].promptFragment)
        : buildAuraDeckImagePrompt(input, cardTitle);
    const reference =
      input.brand === "pawbridge" ? input.uploadedPhotos[0] : undefined;
    const liveUrl = await generateLiveSingleImage(prompt, input.brand, reference);
    if (liveUrl) {
      baseSource = liveUrl;
    }
  }

  const watermarked = await createWatermarkedPreview(baseSource, input.brand, 720);
  return {
    previewImageUrl: watermarked.dataUrl,
    baseSourceUrl: baseSource,
  };
}

/**
 * Generates the unlocked HD artwork pack (4–8 scenes for PawBridge, 4 luxury card/wallpaper variants for AuraDeck).
 */
export async function generateHdAssetPack(
  input: WizardInput,
  assetCount: number,
  cardTitle = "The Still Water Lotus",
  orderId?: string
): Promise<GeneratedAsset[]> {
  const hasLiveImageProvider = Boolean(
    process.env.FAL_KEY || process.env.OPENROUTER_API_KEY
  );

  if (input.brand === "pawbridge") {
    const scenes = PAWBRIDGE_SCENE_SPECS.slice(0, Math.max(4, Math.min(assetCount, 8)));

    if (isLiveMode() && hasLiveImageProvider) {
      const results = await Promise.all(
        scenes.map(async (scene, idx) => {
          const assetId = `asset-${idx + 1}`;
          const prompt = buildPawBridgeImagePrompt(input, scene.promptFragment);
          const rawUrl =
            (await generateLiveSingleImage(
              prompt,
              input.brand,
              input.uploadedPhotos[0]
            )) || MOCK_PAW_SAMPLES[idx % MOCK_PAW_SAMPLES.length].url;
          const url = await uploadGeneratedImageIfPossible(
            rawUrl,
            orderId,
            assetId
          );
          return {
            id: assetId,
            title: `${input.petName} · ${scene.title}`,
            sceneLabel: scene.sceneLabel,
            url,
            width: 3000,
            height: 3000,
            aspectRatio: "1:1" as const,
          };
        })
      );
      return results;
    }

    return scenes.map((scene, idx) => {
      const sample = MOCK_PAW_SAMPLES[idx % MOCK_PAW_SAMPLES.length];
      return {
        id: `asset-${idx + 1}`,
        title: `${input.petName} · ${scene.title}`,
        sceneLabel: scene.sceneLabel,
        url: sample.url,
        width: 3000,
        height: 3000,
        aspectRatio: "1:1" as const,
      };
    });
  }

  // AuraDeck pack
  const auraVariants = [
    { label: "Master Oracle Card", note: "full museum-grade oracle card with ornate Art Nouveau border" },
    { label: "Phone Lock-Screen Wallpaper", note: "vertical atmospheric wallpaper with serene starry headroom" },
    { label: "Reflective Alternate Edition", note: "luminous softer twilight variation of the core symbol" },
    { label: "Keepsake Altar Print", note: "high-contrast gold foil print-ready ceremonial artwork" },
  ].slice(0, Math.max(3, Math.min(assetCount, 4)));

  if (isLiveMode() && hasLiveImageProvider) {
    return Promise.all(
      auraVariants.map(async (variant, idx) => {
        const assetId = `aura-${idx + 1}`;
        const prompt = buildAuraDeckImagePrompt(input, cardTitle, variant.note);
        const rawUrl =
          (await generateLiveSingleImage(prompt, input.brand)) ||
          MOCK_AURA_SAMPLES[idx % MOCK_AURA_SAMPLES.length].url;
        const url = await uploadGeneratedImageIfPossible(
          rawUrl,
          orderId,
          assetId
        );
        return {
          id: assetId,
          title: `${cardTitle} · ${variant.label}`,
          sceneLabel: variant.label,
          url,
          width: 3000,
          height: 3000,
          aspectRatio: "1:1" as const,
        };
      })
    );
  }

  return auraVariants.map((variant, idx) => {
    const sample = MOCK_AURA_SAMPLES[idx % MOCK_AURA_SAMPLES.length];
    return {
      id: `aura-${idx + 1}`,
      title: `${cardTitle} · ${variant.label}`,
      sceneLabel: variant.label,
      url: sample.url,
      width: 3000,
      height: 3000,
      aspectRatio: "1:1" as const,
    };
  });
}
