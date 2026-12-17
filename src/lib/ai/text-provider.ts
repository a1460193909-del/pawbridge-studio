import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import type { AuraDeckInput, PawBridgeInput, WizardInput } from "@/types/order";
import { isLiveMode } from "@/lib/utils";
import {
  AURADECK_READING_SYSTEM_PROMPT,
  PAWBRIDGE_LETTER_SYSTEM_PROMPT,
  buildAuraDeckUserPrompt,
  buildPawBridgeUserPrompt,
  extractTeaserExcerpt,
} from "@/lib/ai/prompts";

export interface GeneratedTextResult {
  cardTitle?: string;
  previewExcerpt: string;
  fullText: string;
  provider: "openrouter" | "anthropic" | "openai" | "mock";
}

function generateMockPawBridgeLetter(input: PawBridgeInput): GeneratedTextResult {
  const name = input.petName.trim();
  const quirk = input.personalityQuirks.trim();
  const memoryLine = input.favoriteMemory?.trim()
    ? `I still think about ${input.favoriteMemory.trim()} whenever the afternoon light stretches warm across the grass here.`
    : `Whenever the warm sun stretches across the meadow here, it feels just like napping beside you on a quiet afternoon.`;

  const shortQuirk =
    quirk.length > 85 ? `${quirk.slice(0, 82).trimEnd()}...` : quirk;
  const fullText = [
    `Hey, it's me—${name}. Even out here in the warm grass, I still haven't outgrown ${shortQuirk}, and I know the house feels a little too quiet without me right beside your footsteps.`,
    `Don't worry—my legs feel light again, and there's an endless warm patch of sunlight that never moves off the meadow. Keeping those silly little habits is just how I carry a piece of home with me.`,
    `${memoryLine} You gave me the kind of safety most creatures only dream of—every gentle scratch behind my ears, every whispered goodbye when you left for the day, and every warm hand resting on my fur when I was tired.`,
    `Please don't stay sad for too long on my account. When you catch a sudden golden beam through the window or laugh out loud at one of my old photos, that's me nudging your hand, reminding you that every single day we had together was my favorite day.`,
    `Save a spot in the sun for me, okay? I'll be waiting with a wagging tail and zero rush.\n\nAlways yours,\n${name}`,
  ].join("\n\n");

  return {
    previewExcerpt: extractTeaserExcerpt(fullText),
    fullText,
    provider: "mock",
  };
}

function generateMockAuraDeckReading(input: AuraDeckInput): GeneratedTextResult {
  const cardsByMood: Record<string, { title: string; archetype: string }> = {
    "At a Crossroads": {
      title: "The Midnight Compass",
      archetype: "Quiet Clarity Before Movement",
    },
    "Sleepless Overthinking": {
      title: "The Still Water Lotus",
      archetype: "Resting Beneath the Surface Noise",
    },
    "Quiet Heartache": {
      title: "The Quiet Jasmine",
      archetype: "Tenderness That Outlasts the Night",
    },
    "Ready for a New Chapter": {
      title: "The Gilded Threshold",
      archetype: "Stepping Lightly Into Unwritten Gold",
    },
    "Seeking Grounding": {
      title: "The Lantern Anchor",
      archetype: "Returning Home to Your Own Breath",
    },
  };

  const chosen = cardsByMood[input.mood] ?? {
    title: "The Still Water Lotus",
    archetype: "Quiet Clarity Before Movement",
  };
  const greeting = input.seekerName?.trim()
    ? `${input.seekerName.trim()}, tonight's card is`
    : "Tonight's card is";
  const shortDilemma =
    input.dilemma.length > 90
      ? `${input.dilemma.slice(0, 87).trimEnd()}...`
      : input.dilemma;

  const opening = `${greeting} ${chosen.title} — ${chosen.archetype}. You don't have to solve the entire horizon before sunrise; the knot you are holding around "${shortDilemma}" is asking for witness, not urgency.`;

  const fullText = [
    opening,
    `THE MIRROR\nWhen your mind loops in the quiet hours, it is rarely because you lack answers—it is because a part of you is trying to protect your future self from regret. Carrying "${input.focusArea}" alone makes every choice feel heavier and more permanent than it truly is.`,
    `THE SHIFT\nNotice the difference between a decision made from exhaustion and one made from stillness. Just as water only reflects the moon once the ripples settle, your next honest move becomes unmistakable the moment you stop demanding perfection from yourself tonight.`,
    `THE GENTLE STEP\nBefore tomorrow evening, take ten unhurried minutes away from screens and write down one small boundary or conversation you've been postponing—not to fix everything at once, simply to honor what your quieter voice already knows.`,
  ].join("\n\n");

  return {
    cardTitle: chosen.title,
    previewExcerpt: extractTeaserExcerpt(opening),
    fullText,
    provider: "mock",
  };
}

function parseAuraJson(raw: string, fallback: GeneratedTextResult): GeneratedTextResult {
  try {
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed = JSON.parse(cleaned) as {
      cardTitle?: string;
      archetype?: string;
      opening?: string;
      mirror?: string;
      shift?: string;
      gentleStep?: string;
    };

    const cardTitle = parsed.cardTitle || fallback.cardTitle || "The Still Water Lotus";
    const opening = parsed.opening || fallback.previewExcerpt;
    const sections = [
      opening,
      parsed.mirror ? `THE MIRROR\n${parsed.mirror}` : null,
      parsed.shift ? `THE SHIFT\n${parsed.shift}` : null,
      parsed.gentleStep ? `THE GENTLE STEP\n${parsed.gentleStep}` : null,
    ].filter(Boolean);

    return {
      cardTitle,
      previewExcerpt: extractTeaserExcerpt(opening),
      fullText: sections.join("\n\n"),
      provider: fallback.provider,
    };
  } catch {
    return fallback;
  }
}

export async function generateEmpatheticText(
  input: WizardInput
): Promise<GeneratedTextResult> {
  const mockResult =
    input.brand === "pawbridge"
      ? generateMockPawBridgeLetter(input)
      : generateMockAuraDeckReading(input);

  if (!isLiveMode()) {
    return mockResult;
  }

  const systemPrompt =
    input.brand === "pawbridge"
      ? PAWBRIDGE_LETTER_SYSTEM_PROMPT
      : AURADECK_READING_SYSTEM_PROMPT;
  const userPrompt =
    input.brand === "pawbridge"
      ? buildPawBridgeUserPrompt(input)
      : buildAuraDeckUserPrompt(input);

  // Primary unified gateway (Alipay-friendly): OpenRouter
  if (process.env.OPENROUTER_API_KEY) {
    try {
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://www.pawbridgeart.com",
            "X-Title": "PawBridge",
          },
          signal: AbortSignal.timeout(25_000),
          body: JSON.stringify({
            model:
              process.env.OPENROUTER_TEXT_MODEL || "deepseek/deepseek-chat",
            temperature: 0.85,
            max_tokens: 900,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        console.error(
          "[text-provider] OpenRouter HTTP error:",
          response.status,
          errText
        );
      } else {
        const completion = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const rawText =
          completion.choices?.[0]?.message?.content?.trim() ?? "";
        if (rawText) {
          if (input.brand === "auradeck") {
            return parseAuraJson(rawText, {
              ...mockResult,
              provider: "openrouter",
            });
          }
          return {
            previewExcerpt: extractTeaserExcerpt(rawText),
            fullText: rawText,
            provider: "openrouter",
          };
        }
      }
    } catch (err) {
      console.error(
        "[text-provider] OpenRouter call failed, checking fallback:",
        err
      );
    }
  }

  // Secondary: Anthropic Claude 3.7 Sonnet
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
      const response = await anthropic.messages.create({
        model: process.env.ANTHROPIC_MODEL || "claude-3-7-sonnet-20250219",
        max_tokens: 900,
        temperature: 0.85,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      });

      const textBlock = response.content.find((b) => b.type === "text");
      const rawText = textBlock && "text" in textBlock ? textBlock.text.trim() : "";
      if (rawText) {
        if (input.brand === "auradeck") {
          return parseAuraJson(rawText, { ...mockResult, provider: "anthropic" });
        }
        return {
          previewExcerpt: extractTeaserExcerpt(rawText),
          fullText: rawText,
          provider: "anthropic",
        };
      }
    } catch (err) {
      console.error("[text-provider] Anthropic call failed, checking fallback:", err);
    }
  }

  // Fallback: OpenAI GPT-4o
  if (process.env.OPENAI_API_KEY) {
    try {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o",
        temperature: 0.85,
        max_tokens: 900,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      });
      const rawText = completion.choices[0]?.message?.content?.trim() ?? "";
      if (rawText) {
        if (input.brand === "auradeck") {
          return parseAuraJson(rawText, { ...mockResult, provider: "openai" });
        }
        return {
          previewExcerpt: extractTeaserExcerpt(rawText),
          fullText: rawText,
          provider: "openai",
        };
      }
    } catch (err) {
      console.error("[text-provider] OpenAI fallback failed, using mock:", err);
    }
  }

  return mockResult;
}
