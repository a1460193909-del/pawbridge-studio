import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";
import { getAppUrl } from "@/lib/utils";
import type { BrandId } from "@/types/order";

export interface WatermarkResult {
  buffer: Buffer;
  dataUrl: string;
  width: number;
  height: number;
}

/**
 * Loads an image buffer from a local public path, data URL, or remote HTTP URL.
 */
async function loadImageBuffer(
  source: string,
  brand: BrandId
): Promise<Buffer> {
  if (source.startsWith("data:image/")) {
    const base64 = source.split(",")[1];
    if (!base64) throw new Error("Invalid base64 data URL");
    return Buffer.from(base64, "base64");
  }

  if (source.startsWith("http://") || source.startsWith("https://")) {
    const res = await fetch(source);
    if (!res.ok) {
      throw new Error(`Failed to fetch image from ${source}: ${res.status}`);
    }
    return Buffer.from(await res.arrayBuffer());
  }

  // Local path under public/, with CDN fallback on Vercel serverless functions
  const cleaned = source.replace(/^\/+/, "");
  const fullPath = path.join(process.cwd(), "public", cleaned);
  try {
    return await fs.readFile(fullPath);
  } catch {
    const appUrl = getAppUrl(brand);
    const origin =
      appUrl !== "http://localhost:3000"
        ? appUrl
        : process.env.VERCEL_URL
          ? `https://${process.env.VERCEL_URL}`
          : appUrl;
    const fallbackUrl = `${origin}/${cleaned}`;
    const res = await fetch(fallbackUrl);
    if (!res.ok) {
      throw new Error(
        `Failed to load local asset ${cleaned} and fallback ${fallbackUrl}: ${res.status}`
      );
    }
    return Buffer.from(await res.arrayBuffer());
  }
}

/**
 * Minimal geometric vector glyphs on a 10x14 coordinate grid.
 * Rendered purely as SVG `<path>` elements so Sharp/librsvg never depends on
 * OS-installed fonts (eliminating "□□□□" tofu boxes on Vercel Linux containers).
 */
const VECTOR_GLYPHS: Record<string, string> = {
  A: "M1 14 L5 0 L9 14 M2.4 9.5 L7.6 9.5",
  B: "M1.5 14 L1.5 0 L6.5 0 C8.8 0 9.5 1.3 9.5 3.3 C9.5 5.2 8.4 6.5 6.5 6.8 L1.5 6.8 M6.5 6.8 C8.8 7 9.8 8.3 9.8 10.4 C9.8 12.6 8.6 14 6.2 14 L1.5 14",
  C: "M9.2 3 C8.4 1.1 6.9 0 5.1 0 C2.3 0 0.8 2.5 0.8 7 C0.8 11.5 2.3 14 5.1 14 C7 14 8.5 12.9 9.2 11",
  D: "M1.5 14 L1.5 0 L5.4 0 C8.4 0 9.8 2.4 9.8 7 C9.8 11.6 8.4 14 5.4 14 Z",
  E: "M8.8 0 L1.5 0 L1.5 14 L9 14 M1.5 6.8 L7.6 6.8",
  F: "M8.8 0 L1.5 0 L1.5 14 M1.5 6.8 L7.4 6.8",
  G: "M9.2 3 C8.4 1.1 6.9 0 5.1 0 C2.3 0 0.8 2.5 0.8 7 C0.8 11.5 2.3 14 5.3 14 C7.7 14 9.2 12.6 9.4 10.5 L9.4 7.5 L5.6 7.5",
  H: "M1.5 0 L1.5 14 M8.8 0 L8.8 14 M1.5 6.8 L8.8 6.8",
  I: "M5 0 L5 14 M2.5 0 L7.5 0 M2.5 14 L7.5 14",
  J: "M7.8 0 L7.8 10.2 C7.8 12.6 6.5 14 4.4 14 C2.6 14 1.4 12.8 1.2 11",
  K: "M1.5 0 L1.5 14 M8.8 0 L1.8 7.2 L9.2 14",
  L: "M1.5 0 L1.5 14 L8.8 14",
  M: "M1 14 L1 0 L5.2 9 L9.4 0 L9.4 14",
  N: "M1.5 14 L1.5 0 L8.8 14 L8.8 0",
  O: "M5.2 0 C2.3 0 0.8 2.5 0.8 7 C0.8 11.5 2.3 14 5.2 14 C8.1 14 9.6 11.5 9.6 7 C9.6 2.5 8.1 0 5.2 0 Z",
  P: "M1.5 14 L1.5 0 L6.4 0 C8.7 0 9.6 1.5 9.6 3.8 C9.6 6.1 8.7 7.6 6.4 7.6 L1.5 7.6",
  Q: "M5.2 0 C2.3 0 0.8 2.5 0.8 7 C0.8 11.5 2.3 14 5.2 14 C8.1 14 9.6 11.5 9.6 7 C9.6 2.5 8.1 0 5.2 0 Z M6.6 10.6 L9.8 14.2",
  R: "M1.5 14 L1.5 0 L6.4 0 C8.6 0 9.5 1.4 9.5 3.6 C9.5 5.8 8.4 7.2 6.2 7.3 L1.5 7.3 M5.8 7.3 L9.4 14",
  S: "M8.8 2.5 C8.2 0.9 6.8 0 5 0 C2.8 0 1.3 1.3 1.3 3.2 C1.3 5.2 2.6 6 5.2 6.7 C7.8 7.4 9.2 8.4 9.2 10.6 C9.2 12.7 7.5 14 5 14 C2.9 14 1.5 12.9 1 11.2",
  T: "M0.8 0 L9.4 0 M5.1 0 L5.1 14",
  U: "M1.5 0 L1.5 9.5 C1.5 12.4 3 14 5.2 14 C7.4 14 8.9 12.4 8.9 9.5 L8.9 0",
  V: "M1 0 L5.1 14 L9.2 0",
  W: "M0.6 0 L2.7 14 L5.2 4.5 L7.7 14 L9.8 0",
  X: "M1.2 0 L9 14 M9 0 L1.2 14",
  Y: "M1 0 L5.1 7.2 L9.2 0 M5.1 7.2 L5.1 14",
  Z: "M1.2 0 L9 0 L1.2 14 L9 14",
  "0": "M5.1 0 C2.4 0 1.1 2.5 1.1 7 C1.1 11.5 2.4 14 5.1 14 C7.8 14 9.1 11.5 9.1 7 C9.1 2.5 7.8 0 5.1 0 Z",
  "1": "M3 2.5 L5.4 0 L5.4 14 M2.6 14 L8.2 14",
  "2": "M1.4 3 C1.9 1.1 3.3 0 5.2 0 C7.5 0 9 1.4 9 3.6 C9 5.7 7.7 7 5.2 9.1 L1.2 14 L9.2 14",
  "3": "M1.6 2.2 C2.4 0.8 3.6 0 5.2 0 C7.4 0 8.8 1.3 8.8 3.2 C8.8 5 7.6 6.3 5.6 6.6 L4.2 6.6 M5.6 6.6 C7.9 6.9 9.2 8.2 9.2 10.3 C9.2 12.6 7.5 14 5.1 14 C3.3 14 2 13.1 1.3 11.7",
  "4": "M7.2 14 L7.2 0 L1 9.8 L9.6 9.8",
  "5": "M8.6 0 L2 0 L1.4 6.2 C2.4 5.3 3.7 4.9 5.2 4.9 C7.6 4.9 9.2 6.5 9.2 9.4 C9.2 12.3 7.5 14 5 14 C3 14 1.6 13 1 11.4",
  "6": "M8.6 2.2 C7.8 0.8 6.5 0 5 0 C2.3 0 1 2.6 1 7.4 C1 11.7 2.5 14 5.3 14 C7.8 14 9.3 12.2 9.3 9.7 C9.3 7.1 7.7 5.5 5.3 5.5 C3.4 5.5 2 6.6 1.3 8.2",
  "7": "M1.2 0 L9.2 0 L3.6 14",
  "8": "M5.1 0 C3 0 1.6 1.3 1.6 3.3 C1.6 5.2 3 6.4 5.1 6.6 C7.2 6.4 8.6 5.2 8.6 3.3 C8.6 1.3 7.2 0 5.1 0 Z M5.1 6.6 C2.6 6.9 1.1 8.4 1.1 10.4 C1.1 12.6 2.8 14 5.1 14 C7.4 14 9.1 12.6 9.1 10.4 C9.1 8.4 7.6 6.9 5.1 6.6 Z",
  "9": "M1.4 11.8 C2.2 13.2 3.5 14 5 14 C7.7 14 9 11.4 9 6.6 C9 2.3 7.5 0 4.7 0 C2.2 0 0.7 1.8 0.7 4.3 C0.7 6.9 2.3 8.5 4.7 8.5 C6.6 8.5 8 7.4 8.7 5.8",
  "-": "M2 7 L8 7",
  "·": "M4.5 7 A0.6 0.6 0 1 0 5.7 7 A0.6 0.6 0 1 0 4.5 7",
};

function renderVectorLabelSvg(options: {
  text: string;
  x: number;
  y: number;
  height: number;
  letterSpacing?: number;
  stroke: string;
  strokeWidth: number;
  align?: "left" | "center";
}): string {
  const upper = options.text.toUpperCase();
  const scale = options.height / 14;
  const charAdvance = 10 + (options.letterSpacing ?? 3.5);
  const spaceAdvance = 7.5 + (options.letterSpacing ?? 3.5);

  let cursor = 0;
  const segments: string[] = [];

  for (const ch of upper) {
    if (ch === " ") {
      cursor += spaceAdvance;
      continue;
    }
    const d = VECTOR_GLYPHS[ch];
    if (d) {
      segments.push(`<path d="${d}" transform="translate(${cursor.toFixed(2)}, 0)" />`);
      cursor += charAdvance;
    }
  }

  const rawWidth = Math.max(0, cursor - (options.letterSpacing ?? 3.5));
  const scaledWidth = rawWidth * scale;
  const startX =
    options.align === "center" ? options.x - scaledWidth / 2 : options.x;

  return `<g transform="translate(${startX.toFixed(2)}, ${options.y.toFixed(2)}) scale(${scale.toFixed(4)})" fill="none" stroke="${options.stroke}" stroke-width="${(options.strokeWidth / scale).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round">${segments.join("")}</g>`;
}

/**
 * Builds a crisp semi-transparent diagonal watermark SVG overlay using pure vector paths.
 * Composited server-side into preview image pixels so it cannot be removed via DevTools
 * and never suffers from missing system fonts on serverless Linux environments.
 */
export function buildWatermarkSvg(
  width: number,
  height: number,
  brand: BrandId
): Buffer {
  const label = brand === "pawbridge" ? "PAWBRIDGE PREVIEW" : "AURADECK PREVIEW";
  const sublabel = "UNLOCK 3000PX WATERMARK-FREE HD";
  const strokeColor =
    brand === "pawbridge" ? "rgba(255,255,255,0.44)" : "rgba(212,175,55,0.40)";
  const tileStrokeColor =
    brand === "pawbridge" ? "rgba(255,255,255,0.34)" : "rgba(244,236,216,0.32)";
  const pillFill =
    brand === "pawbridge" ? "rgba(43,37,32,0.52)" : "rgba(11,10,18,0.64)";

  const tileLabel = renderVectorLabelSvg({
    text: label,
    x: 18,
    y: 52,
    height: 13,
    letterSpacing: 3.4,
    stroke: tileStrokeColor,
    strokeWidth: 1.5,
    align: "left",
  });

  const centerTitle = renderVectorLabelSvg({
    text: label,
    x: 0,
    y: -17,
    height: 14,
    letterSpacing: 3.2,
    stroke: "#FFFFFF",
    strokeWidth: 1.8,
    align: "center",
  });

  const centerSub = renderVectorLabelSvg({
    text: sublabel,
    x: 0,
    y: 8,
    height: 7.5,
    letterSpacing: 2.8,
    stroke: "rgba(255,255,255,0.88)",
    strokeWidth: 1.05,
    align: "center",
  });

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <pattern id="wmTile" width="310" height="170" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
          ${tileLabel}
          <line x1="18" y1="74" x2="245" y2="74" stroke="${strokeColor}" stroke-width="0.9" stroke-opacity="0.65" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#wmTile)" />
      <g transform="translate(${Math.round(width / 2)}, ${Math.round(height / 2)})">
        <rect x="-195" y="-36" width="390" height="72" rx="36" fill="${pillFill}" stroke="${strokeColor}" stroke-width="1.25" />
        ${centerTitle}
        <line x1="-130" y1="1.5" x2="130" y2="1.5" stroke="${strokeColor}" stroke-width="0.7" stroke-opacity="0.55" />
        ${centerSub}
      </g>
    </svg>
  `;

  return Buffer.from(svg);
}

/**
 * Downscales an image to a low-res preview (max 720px) and composites a server-side
 * tiled watermark directly into the JPEG bytes.
 */
export async function createWatermarkedPreview(
  source: string | Buffer,
  brand: BrandId,
  targetSize = 720
): Promise<WatermarkResult> {
  const inputBuffer =
    typeof source === "string" ? await loadImageBuffer(source, brand) : source;

  const resized = await sharp(inputBuffer)
    .resize(targetSize, targetSize, { fit: "cover", position: "center" })
    .toBuffer({ resolveWithObject: true });

  const width = resized.info.width;
  const height = resized.info.height;
  const overlaySvg = buildWatermarkSvg(width, height, brand);

  const outputBuffer = await sharp(resized.data)
    .composite([{ input: overlaySvg, top: 0, left: 0 }])
    .jpeg({ quality: 78, mozjpeg: true })
    .toBuffer();

  return {
    buffer: outputBuffer,
    dataUrl: `data:image/jpeg;base64,${outputBuffer.toString("base64")}`,
    width,
    height,
  };
}
