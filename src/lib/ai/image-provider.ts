import { fal } from "@fal-ai/client";
import type { GeneratedAsset, WizardInput } from "@/types/order";
import { isLiveMode } from "@/lib/utils";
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

  if (isLiveMode() && process.env.FAL_KEY) {
    const prompt =
      input.brand === "pawbridge"
        ? buildPawBridgeImagePrompt(input, PAWBRIDGE_SCENE_SPECS[0].promptFragment)
        : buildAuraDeckImagePrompt(input, cardTitle);
    const reference =
      input.brand === "pawbridge" ? input.uploadedPhotos[0] : undefined;
    const liveUrl = await generateFalSingleImage(prompt, reference);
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
  cardTitle = "The Still Water Lotus"
): Promise<GeneratedAsset[]> {
  if (input.brand === "pawbridge") {
    const scenes = PAWBRIDGE_SCENE_SPECS.slice(0, Math.max(4, Math.min(assetCount, 8)));

    if (isLiveMode() && process.env.FAL_KEY) {
      const results = await Promise.all(
        scenes.map(async (scene, idx) => {
          const prompt = buildPawBridgeImagePrompt(input, scene.promptFragment);
          const url =
            (await generateFalSingleImage(prompt, input.uploadedPhotos[0])) ||
            MOCK_PAW_SAMPLES[idx % MOCK_PAW_SAMPLES.length].url;
          return {
            id: `asset-${idx + 1}`,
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

  if (isLiveMode() && process.env.FAL_KEY) {
    return Promise.all(
      auraVariants.map(async (variant, idx) => {
        const prompt = buildAuraDeckImagePrompt(input, cardTitle, variant.note);
        const url =
          (await generateFalSingleImage(prompt)) ||
          MOCK_AURA_SAMPLES[idx % MOCK_AURA_SAMPLES.length].url;
        return {
          id: `aura-${idx + 1}`,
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
