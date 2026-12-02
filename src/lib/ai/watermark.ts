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
 * Builds a crisp semi-transparent diagonal watermark SVG overlay.
 * Composited server-side into preview image pixels so it cannot be removed via DevTools.
 */
function buildWatermarkSvg(width: number, height: number, brand: BrandId): Buffer {
  const label = brand === "pawbridge" ? "PAWBRIDGE PREVIEW" : "AURADECK PREVIEW";
  const sublabel = "UNLOCK FOR 3000PX WATERMARK-FREE HD";
  const strokeColor =
    brand === "pawbridge" ? "rgba(255,255,255,0.42)" : "rgba(212,175,55,0.38)";
  const fillColor =
    brand === "pawbridge" ? "rgba(255,255,255,0.52)" : "rgba(244,236,216,0.46)";
  const pillFill =
    brand === "pawbridge" ? "rgba(43,37,32,0.42)" : "rgba(11,10,18,0.58)";

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <pattern id="wmTile" width="280" height="170" patternUnits="userSpaceOnUse" patternTransform="rotate(-26)">
          <text x="20" y="70" fill="${fillColor}" font-family="Georgia, serif" font-size="20" font-weight="600" letter-spacing="4">${label}</text>
          <line x1="20" y1="84" x2="230" y2="84" stroke="${strokeColor}" stroke-width="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#wmTile)" />
      <g transform="translate(${Math.round(width / 2)}, ${Math.round(height / 2)})">
        <rect x="-185" y="-34" width="370" height="68" rx="34" fill="${pillFill}" stroke="${strokeColor}" stroke-width="1.2" />
        <text x="0" y="-4" text-anchor="middle" fill="#FFFFFF" font-family="Georgia, serif" font-size="18" font-weight="600" letter-spacing="3">${label}</text>
        <text x="0" y="18" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-family="sans-serif" font-size="10" letter-spacing="2">${sublabel}</text>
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
