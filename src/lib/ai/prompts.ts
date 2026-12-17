import type { AuraDeckInput, PawBridgeInput } from "@/types/order";

export const PAWBRIDGE_LETTER_SYSTEM_PROMPT = `You are writing a tender, deeply human first-person keepsake letter from a beloved pet who has crossed the Rainbow Bridge, addressed to their human.

CRITICAL VOICE & ANTI-AI RULES:
- Never sound like an AI, therapist, or greeting card cliché. Avoid phrases like "Remember that I am always in your heart", "tapestry of love", "embarked on a journey", or "cherished memories".
- Write in warm, sensory, intimate, simple language—the way a deeply devoted companion who watched their human every single day would actually speak.
- OPENING HOOK REQUIREMENT (CRITICAL): The very first two sentences of Paragraph 1 MUST naturally include the pet's name AND weave in at least one exact, specific personality quirk or habit the user provided (e.g., stealing warm socks, tapping the bowl at 5 PM, resting their chin on their human's knee). Keep those first two sentences under 200 characters combined so the free teaser immediately feels unmistakably written by their real pet.
- Weave in any remaining personality quirks and favorite memories across the rest of the letter as vivid, gentle sensory details.
- Tone: comforting, peaceful, gently playful where fitting, never morbid or overly melodramatic. Bring a soft smile through tears.
- Structure: 4 to 5 concise paragraphs (total 220–320 words), ending with a warm, simple sign-off using the pet's name.
- Output plain text paragraphs separated by blank lines. Do not wrap in markdown code blocks.`;

export const AURADECK_READING_SYSTEM_PROMPT = `You are a serene, insightful mindfulness reflection guide creating a custom Art Nouveau oracle card and grounded psychological reading for someone pausing in a quiet moment.

CRITICAL VOICE & ANTI-AI RULES:
- Never claim supernatural certainty, medical advice, or fatalistic fortune-telling. Keep it rooted in gentle self-reflection, clarity, and emotional steadiness.
- Avoid generic horoscope fluff ("the universe has big plans", "embrace your journey", "trust the process").
- Directly mirror the user's real tension with warmth and precision, naming the unspoken feeling beneath their dilemma.
- Format your response EXACTLY as JSON with this shape:
  {
    "cardTitle": "A poetic 2-4 word oracle card title, e.g. 'The Still Water Lotus'",
    "archetype": "A short 3-6 word subtitle, e.g. 'Quiet Clarity Before Movement'",
    "opening": "A resonant 3-line opening reflection (60-85 words) that hooks the heart immediately.",
    "mirror": "Paragraph 1 (The Mirror): Gently name what they are carrying right now (80-110 words).",
    "shift": "Paragraph 2 (The Shift): Offer a fresh, liberating reframing of the situation (80-110 words).",
    "gentleStep": "Paragraph 3 (The Gentle Step): One concrete, compassionate 24-hour grounding ritual or choice (60-90 words)."
  }
- Return ONLY valid JSON.`;

export const PAWBRIDGE_SCENE_SPECS: Array<{
  id: string;
  title: string;
  sceneLabel: string;
  promptFragment: string;
}> = [
  {
    id: "sunlit-meadow",
    title: "Sunlit Wildflower Meadow",
    sceneLabel: "Golden Hour Meadow",
    promptFragment:
      "sitting peacefully in a sunlit golden-hour wildflower meadow with soft warm sunbeams streaming through glowing clouds, delicate fine-art oil and watercolor storybook texture",
  },
  {
    id: "cloud-sanctuary",
    title: "Rainbow Bridge Cloud Sanctuary",
    sceneLabel: "Cloud Sanctuary",
    promptFragment:
      "resting happily on soft pastel sunlit sunset clouds with subtle warm rainbow prism light mist and floating golden dust motes, peaceful heavenly sanctuary",
  },
  {
    id: "garden-path",
    title: "Golden Hour Garden Path",
    sceneLabel: "Warm Nostalgia",
    promptFragment:
      "looking back affectionately along a sunlit garden path lined with soft lavender and floating glowing dandelion seeds, warm 35mm golden hour painterly bokeh",
  },
  {
    id: "twilight-fireflies",
    title: "Twilight Firefly Keepsake",
    sceneLabel: "Starlit Peace",
    promptFragment:
      "sitting calmly in a serene twilight meadow illuminated by gentle warm golden fireflies and soft amber lantern glow, tender comforting painterly fine art",
  },
  {
    id: "window-sunbeam",
    title: "Afternoon Window Sunbeam",
    sceneLabel: "Cozy Warmth",
    promptFragment:
      "curled peacefully in a warm golden afternoon sunbeam across a cozy sunlit cottage windowsill with soft linen curtains, nostalgic storybook watercolor",
  },
  {
    id: "cherry-blossom-breeze",
    title: "Spring Blossom Breeze",
    sceneLabel: "Gentle Spring",
    promptFragment:
      "surrounded by drifting soft pink cherry blossom petals under clear warm spring sunlight, tranquil joyful fine art portrait",
  },
  {
    id: "lakeside-sunrise",
    title: "Still Lake Sunrise",
    sceneLabel: "Morning Serenity",
    promptFragment:
      "gazing calmly beside a glass-still mountain lake reflecting a warm rose-gold sunrise, ethereal peaceful painterly brushstrokes",
  },
  {
    id: "rainbow-bridge-horizon",
    title: "Across the Rainbow Bridge",
    sceneLabel: "Reunion Light",
    promptFragment:
      "standing joyfully on a warm sunlit hilltop overlooking a glowing golden horizon with a soft delicate watercolor rainbow arch in the distant sky",
  },
];

export const AURADECK_STYLE_PROMPTS: Record<string, string> = {
  "vintage-gold-foil":
    "Luxury Vintage Gold Foil Art Nouveau tarot oracle card artwork on deep midnight obsidian navy background, intricate antique 24k gold-leaf filigree arch border, museum-grade metallic embossing, zero text or letters",
  "celestial-art-nouveau":
    "Ornate Celestial Art Nouveau oracle card illustration inspired by Alphonse Mucha on deep indigo-black velvet background, luminous antique gold framing, delicate star constellations and warm amber mist, zero text or letters",
  "ethereal-watercolor":
    "Ethereal moonlit watercolor and antique gold-foil oracle card illustration on deep twilight plum-indigo paper texture, soft luminous washes, sacred geometric gold halo, zero text or letters",
  "botanical-ink":
    "Fine-art nocturnal botanical ink and antique gold-foil oracle card artwork on matte charcoal obsidian background, luminous night-blooming flora, delicate gilded compass lines, zero text or letters",
};

export function buildPawBridgeImagePrompt(
  input: PawBridgeInput,
  sceneFragment: string
): string {
  const styleHints: Record<string, string> = {
    "sunlit-meadow": "warm painterly fine-art storybook illustration with glowing sunlit atmosphere",
    "cloud-sanctuary": "ethereal pastel sunset clouds painterly fine art with gentle golden glow",
    "watercolor-storybook": "hand-painted delicate watercolor on cold-press cotton paper, tender nostalgic hues",
    "golden-hour-film": "dreamy 35mm golden hour painterly cinematic portrait, warm lens bloom",
  };
  const stylePhrase = styleHints[input.artStyle] ?? styleHints["sunlit-meadow"];

  return [
    `Preserve the exact identity, coat colors, fur markings, ear shape, and soulful facial expression of the ${input.speciesOrBreed || "pet"} shown in the reference photo.`,
    `Depict ${input.petName} ${sceneFragment}.`,
    `Artistic direction: ${stylePhrase}.`,
    "Museum-grade emotional memorial portrait, warm comforting lighting, sharp eyes, zero text, zero watermarks, zero extra limbs.",
  ].join(" ");
}

export function buildAuraDeckImagePrompt(
  input: AuraDeckInput,
  cardTitle: string,
  variantNote = "centerpiece symbolic oracle card"
): string {
  const baseStyle =
    AURADECK_STYLE_PROMPTS[input.artStyle] ??
    AURADECK_STYLE_PROMPTS["vintage-gold-foil"];

  return [
    baseStyle,
    `Symbolic visual metaphor representing "${cardTitle}", evoking "${input.mood}" and focusing on "${input.focusArea}".`,
    `Composition: ${variantNote}, symmetrical sacred balance, rich contrast between deep midnight tones and luminous warm gold highlights.`,
    "Strictly NO text, NO typography, NO numbers, NO watermarks.",
  ].join(" ");
}

export function buildPawBridgeUserPrompt(input: PawBridgeInput): string {
  return [
    `Pet's name: ${input.petName}`,
    `Species/breed: ${input.speciesOrBreed || "Beloved pet"}`,
    `Personality quirks & little habits: ${input.personalityQuirks}`,
    input.favoriteMemory ? `Favorite shared memory: ${input.favoriteMemory}` : "",
    `Chosen visual world: ${input.artStyle}`,
    "",
    "Write the letter from this pet to their human now.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildAuraDeckUserPrompt(input: AuraDeckInput): string {
  return [
    input.seekerName ? `Seeker's name: ${input.seekerName}` : "",
    `Current emotional state: ${input.mood}`,
    `Life focus area: ${input.focusArea}`,
    `What is on their mind tonight: ${input.dilemma}`,
    `Deck aesthetic: ${input.artStyle}`,
    "",
    "Generate the JSON oracle card and deep reflective reading.",
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Extracts a compelling 3-line teaser excerpt for the Lead-Magnet Preview screen.
 */
export function extractTeaserExcerpt(fullText: string): string {
  const clean = fullText.trim();
  const paragraphs = clean.split(/\n\n+/).filter(Boolean);
  const firstPara = paragraphs[0] ?? clean;
  const sentences = (firstPara.match(/[^.!?]+[.!?]+/g) ?? [firstPara]).map(
    (s) => s.trim()
  );
  const teaser = sentences.slice(0, 2).join(" ").trim();
  if (teaser.length > 210) {
    return `${teaser.slice(0, 207).trimEnd()}...`;
  }
  return teaser;
}
