/**
 * Renders 6 watermark-free 1080x1920 (9:16, 30fps) cold-start promo videos
 * (Day 1-3 for PawBridge & AuraDeck) + 4 static 1080x1920 Pinterest/IG Story posters
 * using sharp + Playwright's local ffmpeg binary.
 *
 * Usage:
 *   npm run render:promos
 *   PAWBRIDGE_DOMAIN=pawbridge.art AURADECK_DOMAIN=auradeck.co npm run render:promos
 */
import { spawn } from "child_process";
import { once } from "events";
import { existsSync, mkdirSync, copyFileSync } from "fs";
import path from "path";
import sharp from "sharp";

const ROOT = process.cwd();
const SAMPLES_DIR = path.join(ROOT, "public", "samples");
const VIDEOS_DIR = path.join(ROOT, "marketing", "videos");
const POSTERS_DIR = path.join(ROOT, "marketing", "posters");
const REVIEW_DIR =
  process.env.PROMO_REVIEW_DIR ||
  path.join(
    process.env.USERPROFILE || ROOT,
    ".gemini",
    "antigravity",
    "brain",
    "86d53cd0-1e32-470b-a454-30aa463a0e13",
    "review"
  );

const PAW_DOMAIN = process.env.PAWBRIDGE_DOMAIN?.trim() || "PawBridge";
const AURA_DOMAIN = process.env.AURADECK_DOMAIN?.trim() || "AuraDeck";
const ONLY_BRAND = (process.env.ONLY_BRAND || "").trim().toLowerCase();

const WIDTH = 1080;
const HEIGHT = 1920;
const FPS = 30;

function findFfmpeg() {
  const candidates = [
    process.env.LOCALAPPDATA
      ? path.join(
          process.env.LOCALAPPDATA,
          "ms-playwright",
          "ffmpeg-1013",
          "ffmpeg-win64.exe"
        )
      : "",
    "ffmpeg",
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (candidate === "ffmpeg" || existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(
    "FFmpeg binary not found. Expected ms-playwright ffmpeg-1013 or ffmpeg on PATH."
  );
}

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function wrapText(text, maxChars) {
  const words = text.split(/\s+/);
  const lines = [];
  let curr = "";
  for (const w of words) {
    const next = curr ? `${curr} ${w}` : w;
    if (next.length <= maxChars) {
      curr = next;
    } else {
      if (curr) lines.push(curr);
      curr = w;
    }
  }
  if (curr) lines.push(curr);
  return lines;
}

function svgHeart(cx, cy, size, color) {
  const s = size / 24;
  return `<g transform="translate(${cx - 12 * s}, ${cy - 12 * s}) scale(${s})">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="${color}" />
  </g>`;
}

function svgSparkle(cx, cy, size, color) {
  const r = size / 2;
  const ir = r * 0.28;
  return `<path d="M ${cx} ${cy - r} Q ${cx + ir} ${cy - ir} ${cx + r} ${cy} Q ${cx + ir} ${cy + ir} ${cx} ${cy + r} Q ${cx - ir} ${cy + ir} ${cx - r} ${cy} Q ${cx - ir} ${cy - ir} ${cx} ${cy - r} Z" fill="${color}" />`;
}

function svgArrowHandle(cx, cy, radius, bg, fg, borderColor) {
  return `
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="${bg}" stroke="${borderColor}" stroke-width="5" />
    <path d="M ${cx - 18} ${cy} L ${cx + 18} ${cy} M ${cx - 11} ${cy - 8} L ${cx - 19} ${cy} L ${cx - 11} ${cy + 8} M ${cx + 11} ${cy - 8} L ${cx + 19} ${cy} L ${cx + 11} ${cy + 8}"
      fill="none" stroke="${fg}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
  `;
}

function svgHeader(brand, domainWatermark) {
  const isDark = brand === "auradeck";
  const bg = isDark ? "rgba(10,9,18,0.92)" : "rgba(250,247,242,0.92)";
  const border = isDark ? "rgba(212,175,55,0.22)" : "rgba(184,132,80,0.22)";
  const text = isDark ? "#F5EDD9" : "#2A221C";
  const pillBg = isDark ? "rgba(212,175,55,0.16)" : "rgba(184,132,80,0.16)";
  const pillFg = isDark ? "#D4AF37" : "#986535";
  const ctaBg = isDark ? "#D4AF37" : "#2A221C";
  const ctaFg = isDark ? "#0A0912" : "#FAF7F2";
  const icon = isDark
    ? svgSparkle(106, 98, 28, "#D4AF37")
    : svgHeart(106, 98, 24, "#986535");

  return `
    <rect x="0" y="0" width="${WIDTH}" height="152" fill="${bg}" />
    <line x1="0" y1="152" x2="${WIDTH}" y2="152" stroke="${border}" stroke-width="2" />
    <circle cx="106" cy="98" r="28" fill="${pillBg}" stroke="${pillFg}" stroke-opacity="0.45" stroke-width="2" />
    ${icon}
    <text x="150" y="109" font-family="Georgia, 'Times New Roman', serif" font-size="38" font-weight="700" fill="${text}">${
      isDark ? "AuraDeck" : "PawBridge"
    }</text>
    <rect x="828" y="66" width="184" height="62" rx="31" fill="${ctaBg}" />
    <text x="920" y="106" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="26" font-weight="700" fill="${ctaFg}">Create</text>
    <text x="996" y="1855" text-anchor="end" font-family="'Segoe UI', Arial, sans-serif" font-size="24" font-weight="600" fill="${
      isDark ? "rgba(231,201,103,0.45)" : "rgba(122,84,48,0.45)"
    }">${esc(domainWatermark)}</text>
  `;
}

function buildCaptionOverlay(lines, options = {}) {
  const {
    y = 1525,
    isDark = false,
    pill = false,
    fontSize = 40,
    accentLine = false,
  } = options;

  const lineHeight = Math.round(fontSize * 1.32);
  const totalHeight = lines.length * lineHeight + 48;
  const maxLen = Math.max(...lines.map((l) => l.length));
  const boxWidth = clamp(Math.round(maxLen * fontSize * 0.56 + 96), 440, 940);
  const boxX = (WIDTH - boxWidth) / 2;

  const bg = pill
    ? isDark
      ? "#D4AF37"
      : "#2A221C"
    : isDark
    ? "rgba(20,18,34,0.92)"
    : "rgba(255,255,255,0.94)";
  const stroke = pill
    ? "none"
    : isDark
    ? "rgba(212,175,55,0.45)"
    : "rgba(184,132,80,0.4)";
  const textFill = pill
    ? isDark
      ? "#0A0912"
      : "#FAF7F2"
    : accentLine
    ? isDark
      ? "#E7C967"
      : "#8D5D2E"
    : isDark
    ? "#F5EDD9"
    : "#2A221C";

  const textTags = lines
    .map((line, i) => {
      const ty = y + 36 + fontSize * 0.8 + i * lineHeight;
      return `<text x="540" y="${ty}" text-anchor="middle" font-family="${
        pill ? "'Segoe UI', Arial, sans-serif" : "Georgia, 'Times New Roman', serif"
      }" font-size="${fontSize}" font-weight="${
        pill ? "700" : "600"
      }" fill="${textFill}">${esc(line)}</text>`;
    })
    .join("");

  return `
    <rect x="${boxX}" y="${y}" width="${boxWidth}" height="${totalHeight}" rx="34" fill="${bg}" stroke="${stroke}" stroke-width="2.5" />
    ${textTags}
  `;
}

async function roundedCardBuffer(imagePath, width, height, radius, options = {}) {
  let pipeline = sharp(imagePath).resize(width, height, {
    fit: "cover",
    position: options.position || "center",
  });
  if (options.modulate) {
    pipeline = pipeline.modulate(options.modulate);
  }
  const mask = Buffer.from(
    `<svg width="${width}" height="${height}"><rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" ry="${radius}" fill="#fff"/></svg>`
  );
  return pipeline
    .ensureAlpha()
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
}

async function createVideoEncoder(ffmpegPath, outPath) {
  mkdirSync(path.dirname(outPath), { recursive: true });
  const args = [
    "-y",
    "-f",
    "image2pipe",
    "-vcodec",
    "mjpeg",
    "-r",
    String(FPS),
    "-i",
    "pipe:0",
    "-c:v",
    "libvpx-vp9",
    "-b:v",
    "4500k",
    "-pix_fmt",
    "yuv420p",
    "-deadline",
    "good",
    "-cpu-used",
    "3",
    "-an",
    outPath,
  ];
  const proc = spawn(ffmpegPath, args, { stdio: ["pipe", "ignore", "pipe"] });
  let stderr = "";
  let exited = false;
  let exitCode = null;
  let closeWaiters = [];

  proc.stderr.on("data", (d) => {
    stderr += d.toString();
  });
  proc.on("close", (code) => {
    exited = true;
    exitCode = code;
    for (const resolve of closeWaiters) resolve(code);
    closeWaiters = [];
  });

  const waitForClose = () =>
    exited
      ? Promise.resolve(exitCode)
      : new Promise((resolve) => closeWaiters.push(resolve));

  return {
    async writeFrame(jpgBuffer) {
      if (exited) {
        throw new Error(`FFmpeg exited early (${exitCode}) for ${outPath}:\n${stderr}`);
      }
      if (!proc.stdin.write(jpgBuffer)) {
        await Promise.race([
          once(proc.stdin, "drain"),
          waitForClose().then((code) => {
            throw new Error(`FFmpeg closed (${code}) during pipe for ${outPath}:\n${stderr}`);
          }),
        ]);
      }
    },
    async finish() {
      if (!exited) {
        proc.stdin.end();
        const code = await waitForClose();
        if (code !== 0) {
          throw new Error(`FFmpeg failed (${code}) for ${outPath}:\n${stderr}`);
        }
      } else if (exitCode !== 0) {
        throw new Error(`FFmpeg failed (${exitCode}) for ${outPath}:\n${stderr}`);
      }
    },
  };
}

async function saveReviewFrame(name, frameBuffer) {
  mkdirSync(REVIEW_DIR, { recursive: true });
  await sharp(frameBuffer).png().toFile(path.join(REVIEW_DIR, name));
}

// ---------------------------------------------------------------------------
// 1. Before/After Slider Video Renderer (PawBridge Day 1 & AuraDeck Day 1)
// ---------------------------------------------------------------------------
async function renderSliderVideo(ffmpegPath, config) {
  const {
    id,
    brand,
    outPath,
    beforeImg,
    afterImg,
    beforeLabel,
    afterLabel,
    badgeText,
    headline1,
    headline2,
    domainWatermark,
    captions,
  } = config;

  const isDark = brand === "auradeck";
  const totalFrames = 10 * FPS; // 300 frames
  const cardSize = 900;
  const cardX = (WIDTH - cardSize) / 2; // 90
  const cardY = 530;

  const afterCardBuf = await roundedCardBuffer(afterImg, cardSize, cardSize, 42);
  const beforeCardRaw = await roundedCardBuffer(beforeImg, cardSize, cardSize, 42);

  // Pre-bake static studio background + header + badge + headline + base after-card
  const baseBgSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%">
          ${
            isDark
              ? `<stop offset="0%" stop-color="#0D0B18" /><stop offset="50%" stop-color="#141126" /><stop offset="100%" stop-color="#08070F" />`
              : `<stop offset="0%" stop-color="#FAF7F2" /><stop offset="60%" stop-color="#F5EDE1" /><stop offset="100%" stop-color="#EDE0CE" />`
          }
        </linearGradient>
      </defs>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)" />
      ${svgHeader(brand, domainWatermark)}
      <rect x="90" y="198" width="${isDark ? 655 : 540}" height="54" rx="27" fill="${
    isDark ? "#171426" : "#FFFFFF"
  }" stroke="${isDark ? "rgba(212,175,55,0.35)" : "rgba(184,132,80,0.35)"}" stroke-width="2" />
      ${svgSparkle(124, 225, 22, isDark ? "#E7C967" : "#A76E38")}
      <text x="150" y="234" font-family="'Segoe UI', Arial, sans-serif" font-size="24" font-weight="600" fill="${
        isDark ? "#E7C967" : "#8D5D2E"
      }">${esc(badgeText)}</text>

      <text x="90" y="346" font-family="Georgia, 'Times New Roman', serif" font-size="76" font-weight="700" fill="${
        isDark ? "#F5EDD9" : "#2A221C"
      }">${esc(headline1)}</text>
      <text x="90" y="432" font-family="Georgia, 'Times New Roman', serif" font-size="76" font-weight="700" font-style="italic" fill="${
        isDark ? "#E7C967" : "#A76E38"
      }">${esc(headline2)}</text>

      <!-- Card outer drop shadow & border -->
      <rect x="${cardX - 4}" y="${cardY - 4}" width="${cardSize + 8}" height="${cardSize + 8}" rx="46" fill="none" stroke="${
    isDark ? "rgba(212,175,55,0.45)" : "rgba(184,132,80,0.38)"
  }" stroke-width="4" />
    </svg>
  `);

  const baseFramePng = await sharp(baseBgSvg)
    .composite([{ input: afterCardBuf, left: cardX, top: cardY }])
    .png()
    .toBuffer();

  const enc = await createVideoEncoder(ffmpegPath, outPath);
  const keyIndices = new Set([36, 150, totalFrames - 15]);

  for (let f = 0; f < totalFrames; f++) {
    const t = f / FPS;

    // 0.0-2.5s hold before at 88%, 2.5-6.2s glide smoothly across to 6%, 6.2-10s hold full reveal
    let pct;
    if (t < 2.5) {
      pct = 88 - Math.sin((t / 2.5) * Math.PI) * 3;
    } else if (t < 6.2) {
      const p = (t - 2.5) / 3.7;
      // slight brief hesitation around 50%
      pct = 88 - easeInOutCubic(p) * 82;
    } else {
      pct = 6;
    }

    const clipWidth = Math.max(8, Math.round((pct / 100) * cardSize));
    const clippedBefore = await sharp(beforeCardRaw)
      .extract({ left: 0, top: 0, width: clipWidth, height: cardSize })
      .png()
      .toBuffer();

    const dividerX = cardX + clipWidth;
    const handleY = cardY + cardSize / 2;

    // Determine active caption
    const activeCaption =
      captions.find((c) => t >= c.start && t < c.end) ||
      captions[captions.length - 1];

    const overlaySvg = Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
        <!-- Before / After Pills -->
        <rect x="${cardX + 26}" y="${cardY + 26}" width="220" height="48" rx="24" fill="rgba(0,0,0,0.68)" />
        <text x="${cardX + 136}" y="${cardY + 58}" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="600" fill="#FFFFFF">${esc(
      beforeLabel
    )}</text>

        <rect x="${cardX + cardSize - 256}" y="${cardY + 26}" width="230" height="48" rx="24" fill="${
      isDark ? "#D4AF37" : "#FAF7F2"
    }" />
        <text x="${cardX + cardSize - 141}" y="${cardY + 58}" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="700" fill="${
      isDark ? "#0A0912" : "#2A221C"
    }">${esc(afterLabel)}</text>

        <!-- Slider Divider & Circular Handle -->
        <line x1="${dividerX}" y1="${cardY}" x2="${dividerX}" y2="${
      cardY + cardSize
    }" stroke="#FFFFFF" stroke-width="5" />
        ${svgArrowHandle(
          dividerX,
          handleY,
          44,
          isDark ? "#0A0912" : "#2A221C",
          isDark ? "#E7C967" : "#FAF7F2",
          "#FFFFFF"
        )}

        <!-- Subtle bottom drag hint -->
        <rect x="340" y="${cardY + cardSize - 68}" width="400" height="42" rx="21" fill="rgba(0,0,0,0.52)" />
        <text x="540" y="${cardY + cardSize - 40}" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="600" letter-spacing="1.5" fill="#FFFFFF">DRAG TO REVEAL TRANSFORMATION</text>

        ${buildCaptionOverlay(activeCaption.lines, {
          y: 1515,
          isDark,
          pill: Boolean(activeCaption.pill),
          fontSize: activeCaption.pill ? 38 : 42,
        })}
      </svg>
    `);

    const frameJpg = await sharp(baseFramePng)
      .composite([
        { input: clippedBefore, left: cardX, top: cardY },
        { input: overlaySvg, left: 0, top: 0 },
      ])
      .jpeg({ quality: 90 })
      .toBuffer();

    await enc.writeFrame(frameJpg);

    if (keyIndices.has(f)) {
      const tag = f === 36 ? "early" : f === 150 ? "mid" : "end";
      await saveReviewFrame(`${id}-${tag}.png`, frameJpg);
    }
  }

  await enc.finish();
  console.log(`Rendered ${outPath}`);
}

// ---------------------------------------------------------------------------
// 2. Emotional Scroll Video Renderer (PawBridge Day 2 & AuraDeck Day 2)
// ---------------------------------------------------------------------------
async function renderScrollVideo(ffmpegPath, config) {
  const {
    id,
    brand,
    outPath,
    artworkImg,
    vaultTitle,
    vaultSubtitle,
    sectionHeading,
    paragraphs,
    highlightParagraphIndex,
    domainWatermark,
    captions,
  } = config;

  const isDark = brand === "auradeck";
  const totalFrames = 14 * FPS; // 420 frames

  // Build tall scrollable letter card (width 940px)
  const cardWidth = 940;
  const padX = 56;
  let cursorY = 128;

  const paraBlocks = [];
  paragraphs.forEach((p, idx) => {
    const isHighlight = idx === highlightParagraphIndex;
    const isSectionLabel = p.heading;
    const textLines = wrapText(p.body, isSectionLabel ? 41 : 40);
    const blockStart = cursorY;

    if (isSectionLabel) {
      paraBlocks.push(
        `<text x="${padX}" y="${cursorY}" font-family="'Segoe UI', Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="3" fill="${
          isDark ? "#E7C967" : "#A76E38"
        }">${esc(p.heading)}</text>`
      );
      cursorY += 42;
    }

    const bodyStart = cursorY;
    const fontSize = idx === 0 && !isSectionLabel ? 36 : 33;
    const lh = Math.round(fontSize * 1.48);

    if (isHighlight) {
      const boxH = textLines.length * lh + 32;
      paraBlocks.push(
        `<rect x="${padX - 20}" y="${bodyStart - 34}" width="${
          cardWidth - (padX - 20) * 2
        }" height="${boxH}" rx="20" fill="${
          isDark ? "rgba(212,175,55,0.13)" : "rgba(184,132,80,0.12)"
        }" stroke="${
          isDark ? "rgba(212,175,55,0.45)" : "rgba(184,132,80,0.42)"
        }" stroke-width="2" />`
      );
    }

    textLines.forEach((line) => {
      paraBlocks.push(
        `<text x="${padX}" y="${cursorY}" font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-weight="${
          isHighlight ? "600" : "400"
        }" fill="${isDark ? "#F5EDD9" : "#2A221C"}">${esc(line)}</text>`
      );
      cursorY += lh;
    });

    cursorY += isHighlight ? 46 : 34;
    if (blockStart === 0) cursorY += 0;
  });

  const letterCardHeight = cursorY + 40;
  const scrollerHeight = 700 + letterCardHeight + 160;

  const heroThumb = await roundedCardBuffer(artworkImg, 480, 480, 34);
  const scrollerSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${scrollerHeight}">
      <rect width="${WIDTH}" height="${scrollerHeight}" fill="${
    isDark ? "#0A0912" : "#FAF7F2"
  }" />
      <!-- Unlocked Pill -->
      <rect x="290" y="20" width="500" height="48" rx="24" fill="${
        isDark ? "rgba(212,175,55,0.16)" : "rgba(4,120,87,0.12)"
      }" />
      <text x="540" y="52" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="1.5" fill="${
        isDark ? "#E7C967" : "#065F46"
      }">UNLOCKED · WATERMARK-FREE HD VAULT</text>

      <text x="540" y="122" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="50" font-weight="700" fill="${
        isDark ? "#F5EDD9" : "#2A221C"
      }">${esc(vaultTitle)}</text>
      <text x="540" y="160" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="24" fill="${
        isDark ? "#A9A0BC" : "#7A6D62"
      }">${esc(vaultSubtitle)}</text>

      <!-- Letter Card -->
      <rect x="70" y="700" width="${cardWidth}" height="${letterCardHeight}" rx="40" fill="${
    isDark ? "#141222" : "#FFFFFF"
  }" stroke="${isDark ? "rgba(212,175,55,0.28)" : "rgba(184,132,80,0.25)"}" stroke-width="2.5" />
      <text x="${70 + padX}" y="772" font-family="'Segoe UI', Arial, sans-serif" font-size="23" font-weight="700" letter-spacing="3.5" fill="${
    isDark ? "#D4AF37" : "#A76E38"
  }">${esc(sectionHeading.toUpperCase())}</text>

      <g transform="translate(70, 700)">
        ${paraBlocks.join("")}
      </g>
    </svg>
  `);

  const scrollerPng = await sharp(scrollerSvg)
    .composite([{ input: heroThumb, left: 300, top: 192 }])
    .png()
    .toBuffer();

  const headerOverlaySvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="240">
      ${svgHeader(brand, "")}
    </svg>
  `);
  const bottomFadeSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="460">
      <defs>
        <linearGradient id="fade" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${isDark ? "#0A0912" : "#FAF7F2"}" stop-opacity="0" />
          <stop offset="35%" stop-color="${isDark ? "#0A0912" : "#FAF7F2"}" stop-opacity="0.92" />
          <stop offset="100%" stop-color="${isDark ? "#0A0912" : "#FAF7F2"}" stop-opacity="1" />
        </linearGradient>
      </defs>
      <rect width="${WIDTH}" height="460" fill="url(#fade)" />
    </svg>
  `);

  const viewportTop = 175;
  const maxScroll = Math.max(200, scrollerHeight - (HEIGHT - 560));

  const enc = await createVideoEncoder(ffmpegPath, outPath);
  const keyIndices = new Set([45, 220, totalFrames - 18]);

  for (let f = 0; f < totalFrames; f++) {
    const t = f / FPS;

    // 0-2.0s hold portrait top, 2.0-11.2s smooth reading scroll, 11.2-14.0s hold closing
    let scrollY = 0;
    if (t >= 2.0 && t < 11.2) {
      const p = (t - 2.0) / 9.2;
      scrollY = Math.round(easeInOutCubic(p) * maxScroll);
    } else if (t >= 11.2) {
      scrollY = maxScroll;
    }

    const extractHeight = Math.min(HEIGHT - viewportTop, scrollerHeight - scrollY);
    const viewSlice = await sharp(scrollerPng)
      .extract({ left: 0, top: scrollY, width: WIDTH, height: extractHeight })
      .png()
      .toBuffer();

    const activeCaption =
      captions.find((c) => t >= c.start && t < c.end) ||
      captions[captions.length - 1];

    const captionSvg = Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
        ${buildCaptionOverlay(activeCaption.lines, {
          y: 1520,
          isDark,
          pill: Boolean(activeCaption.pill),
          fontSize: activeCaption.pill ? 37 : 40,
        })}
        <text x="996" y="1855" text-anchor="end" font-family="'Segoe UI', Arial, sans-serif" font-size="24" font-weight="600" fill="${
          isDark ? "rgba(231,201,103,0.45)" : "rgba(122,84,48,0.45)"
        }">${esc(domainWatermark)}</text>
      </svg>
    `);

    const frameJpg = await sharp({
      create: {
        width: WIDTH,
        height: HEIGHT,
        channels: 4,
        background: isDark
          ? { r: 10, g: 9, b: 18, alpha: 1 }
          : { r: 250, g: 247, b: 242, alpha: 1 },
      },
    })
      .composite([
        { input: viewSlice, left: 0, top: viewportTop },
        { input: bottomFadeSvg, left: 0, top: HEIGHT - 460 },
        { input: headerOverlaySvg, left: 0, top: 0 },
        { input: captionSvg, left: 0, top: 0 },
      ])
      .jpeg({ quality: 90 })
      .toBuffer();

    await enc.writeFrame(frameJpg);

    if (keyIndices.has(f)) {
      const tag = f === 45 ? "early" : f === 220 ? "mid" : "end";
      await saveReviewFrame(`${id}-${tag}.png`, frameJpg);
    }
  }

  await enc.finish();
  console.log(`Rendered ${outPath}`);
}

// ---------------------------------------------------------------------------
// 3. PawBridge Day 3: Four Rainbow Bridge Worlds Interactive Poll (9s)
// ---------------------------------------------------------------------------
async function renderPawBridgeDay3Poll(ffmpegPath) {
  const id = "pawbridge-day3-four-worlds-poll";
  const outPath = path.join(VIDEOS_DIR, `${id}.webm`);
  const totalFrames = 9 * FPS; // 270 frames

  const worlds = [
    {
      num: "1",
      title: "Sunlit Wildflower Meadow",
      tag: "Golden Hour Warmth",
      img: path.join(SAMPLES_DIR, "paw-after-1.jpg"),
    },
    {
      num: "2",
      title: "Cloud Sanctuary",
      tag: "Pastel Rainbow Mist",
      img: path.join(SAMPLES_DIR, "paw-after-2.jpg"),
    },
    {
      num: "3",
      title: "Golden Hour Garden Path",
      tag: "35mm Nostalgic Bokeh",
      img: path.join(SAMPLES_DIR, "paw-after-3.jpg"),
    },
    {
      num: "4",
      title: "Twilight Fireflies",
      tag: "Starlit Peace Keepsake",
      img: path.join(SAMPLES_DIR, "paw-after-4.jpg"),
    },
  ];

  const cardSize = 900;
  const cardX = 90;
  const cardY = 500;
  const worldCards = await Promise.all(
    worlds.map((w) => roundedCardBuffer(w.img, cardSize, cardSize, 44))
  );

  const baseBgSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#FAF7F2" />
      ${svgHeader("pawbridge", PAW_DOMAIN)}
      <text x="540" y="268" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="60" font-weight="700" fill="#2A221C">Which Rainbow Bridge world</text>
      <text x="540" y="344" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="60" font-weight="700" font-style="italic" fill="#A76E38">feels most like your angel?</text>
      <rect x="${cardX - 4}" y="${cardY - 4}" width="${cardSize + 8}" height="${cardSize + 8}" rx="48" fill="none" stroke="rgba(184,132,80,0.4)" stroke-width="4" />
    </svg>
  `);
  const basePng = await sharp(baseBgSvg).png().toBuffer();

  const enc = await createVideoEncoder(ffmpegPath, outPath);
  const keyIndices = new Set([35, 145, 250]);

  for (let f = 0; f < totalFrames; f++) {
    const t = f / FPS;
    // 0-1.4s fast 4-world teaser flash, 1.4-9.0s 1.9s per world
    let idx;
    if (t < 1.4) {
      idx = Math.floor(t / 0.35) % 4;
    } else {
      idx = Math.min(3, Math.floor((t - 1.4) / 1.9));
    }
    const w = worlds[idx];

    const overlaySvg = Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
        <!-- World Number Pill -->
        <rect x="125" y="534" width="470" height="62" rx="31" fill="rgba(42,34,28,0.88)" />
        <text x="165" y="574" font-family="'Segoe UI', Arial, sans-serif" font-size="27" font-weight="700" fill="#E8BC8A">#${esc(
          w.num
        )} · ${esc(w.title)}</text>

        <rect x="125" y="1310" width="320" height="48" rx="24" fill="rgba(255,255,255,0.9)" />
        <text x="285" y="1342" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="700" fill="#8D5D2E">${esc(
          w.tag
        )}</text>

        ${buildCaptionOverlay(
          t < 1.4
            ? ["4 peaceful worlds crafted from 1 photo"]
            : idx === 3
            ? ["Drop 1-4 + their name below", 'Comment "BRIDGE" for free preview']
            : [`${w.num}. ${w.title}`, "Drop 1-4 + their name in comments"],
          {
            y: 1500,
            isDark: false,
            pill: idx === 3,
            fontSize: idx === 3 ? 37 : 40,
          }
        )}
      </svg>
    `);

    const frameJpg = await sharp(basePng)
      .composite([
        { input: worldCards[idx], left: cardX, top: cardY },
        { input: overlaySvg, left: 0, top: 0 },
      ])
      .jpeg({ quality: 90 })
      .toBuffer();

    await enc.writeFrame(frameJpg);
    if (keyIndices.has(f)) {
      const tag = f === 35 ? "early" : f === 145 ? "mid" : "end";
      await saveReviewFrame(`${id}-${tag}.png`, frameJpg);
    }
  }

  await enc.finish();
  console.log(`Rendered ${outPath}`);
}

// ---------------------------------------------------------------------------
// 4. AuraDeck Day 3: Screenshot-to-Draw Interactive Card Loop (9s)
// ---------------------------------------------------------------------------
async function renderAuraDeckDay3Screenshot(ffmpegPath) {
  const id = "auradeck-day3-screenshot-draw";
  const outPath = path.join(VIDEOS_DIR, `${id}.webm`);
  const totalFrames = 9 * FPS; // 270 frames

  const cards = [
    {
      title: "The Still Water Lotus",
      style: "Vintage Gold Foil",
      buf: await roundedCardBuffer(
        path.join(SAMPLES_DIR, "aura-after-1.jpg"),
        740,
        990,
        42
      ),
    },
    {
      title: "The Midnight Compass",
      style: "Celestial Art Nouveau",
      buf: await roundedCardBuffer(
        path.join(SAMPLES_DIR, "aura-after-2.jpg"),
        740,
        990,
        42
      ),
    },
    {
      title: "The Quiet Jasmine",
      style: "Botanical Ink & Gold",
      buf: await roundedCardBuffer(
        path.join(SAMPLES_DIR, "aura-after-3.jpg"),
        740,
        990,
        42
      ),
    },
    {
      title: "The Gilded Threshold",
      style: "Ethereal Watercolor",
      buf: await roundedCardBuffer(
        path.join(SAMPLES_DIR, "aura-after-1.jpg"),
        740,
        990,
        42,
        { modulate: { brightness: 1.08, saturation: 1.25, hue: 24 } }
      ),
    },
  ];

  const cardX = (WIDTH - 740) / 2; // 170
  const cardY = 445;

  const baseBgSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#0A0912" />
      ${svgHeader("auradeck", AURA_DOMAIN)}
      <text x="540" y="256" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="62" font-weight="700" fill="#F5EDD9">Screenshot to see which card</text>
      <text x="540" y="332" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="62" font-weight="700" font-style="italic" fill="#E7C967">finds you tonight</text>
      <text x="540" y="388" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="25" letter-spacing="2.5" fill="#A9A0BC">PAUSE ON YOUR DRAW · CUSTOM ARCHETYPES</text>
      <rect x="${cardX - 4}" y="${cardY - 4}" width="748" height="998" rx="46" fill="none" stroke="rgba(212,175,55,0.55)" stroke-width="4" />
    </svg>
  `);
  const basePng = await sharp(baseBgSvg).png().toBuffer();

  const endCardSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#0A0912" />
      ${svgHeader("auradeck", AURA_DOMAIN)}
      <rect x="86" y="420" width="908" height="940" rx="46" fill="#141222" stroke="#D4AF37" stroke-width="3" />
      ${svgSparkle(540, 560, 72, "#D4AF37")}
      <text x="540" y="690" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="62" font-weight="700" fill="#F5EDD9">Which card did you catch?</text>
      <text x="540" y="772" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="40" font-style="italic" fill="#E7C967">Drop its name in the comments below</text>
      <line x1="280" y1="848" x2="800" y2="848" stroke="rgba(212,175,55,0.3)" stroke-width="2" />
      <text x="540" y="942" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="34" fill="#D8CFE8">Want an Art Nouveau card painted</text>
      <text x="540" y="994" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="34" fill="#D8CFE8">specifically for YOUR 2 AM thoughts?</text>
      <rect x="200" y="1090" width="680" height="106" rx="53" fill="#D4AF37" />
      <text x="540" y="1156" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="38" font-weight="700" fill="#0A0912">Comment &quot;CARD&quot; for free preview</text>
    </svg>
  `);
  const endCardJpg = await sharp(endCardSvg).jpeg({ quality: 92 }).toBuffer();

  const enc = await createVideoEncoder(ffmpegPath, outPath);
  const keyIndices = new Set([25, 130, 245]);

  for (let f = 0; f < totalFrames; f++) {
    const t = f / FPS;

    if (t >= 7.0) {
      await enc.writeFrame(endCardJpg);
      if (keyIndices.has(f)) {
        await saveReviewFrame(`${id}-end.png`, endCardJpg);
      }
      continue;
    }

    // 0.0-2.0s hold lotus calmly; 2.0-7.0s crisp 0.16s fast shuffle
    const cardIdx = t < 2.0 ? 0 : Math.floor((t - 2.0) / 0.16) % cards.length;
    const c = cards[cardIdx];

    const overlaySvg = Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
        <rect x="240" y="1352" width="600" height="62" rx="31" fill="rgba(10,9,18,0.88)" stroke="rgba(212,175,55,0.5)" stroke-width="2" />
        <text x="540" y="1393" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="30" font-weight="700" fill="#E7C967">${esc(
          c.title
        )}</text>
        ${buildCaptionOverlay(
          t < 2.0
            ? ["Take a slow breath before you pause..."]
            : ["PAUSE / SCREENSHOT NOW", `${c.style}`],
          {
            y: 1515,
            isDark: true,
            pill: t >= 2.0,
            fontSize: 38,
          }
        )}
      </svg>
    `);

    const frameJpg = await sharp(basePng)
      .composite([
        { input: c.buf, left: cardX, top: cardY },
        { input: overlaySvg, left: 0, top: 0 },
      ])
      .jpeg({ quality: 90 })
      .toBuffer();

    await enc.writeFrame(frameJpg);
    if (keyIndices.has(f)) {
      const tag = f === 25 ? "early" : "mid";
      await saveReviewFrame(`${id}-${tag}.png`, frameJpg);
    }
  }

  await enc.finish();
  console.log(`Rendered ${outPath}`);
}

// ---------------------------------------------------------------------------
// 5. Static 1080x1920 Story & Pinterest Poster Generator
// ---------------------------------------------------------------------------
async function renderStoryPoster(spec) {
  const { filename, brand, title, artworkImg, quoteExcerpt, footerText } = spec;
  const isDark = brand === "auradeck";
  const artSize = 860;
  const artX = (WIDTH - artSize) / 2;
  const artY = 290;

  const artBuf = await roundedCardBuffer(artworkImg, artSize, artSize, 42);
  const quoteLines = wrapText(`"${quoteExcerpt}"`, 34).slice(0, 5);

  const svg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      <defs>
        <linearGradient id="pbg" x1="0%" y1="0%" x2="0%" y2="100%">
          ${
            isDark
              ? `<stop offset="0%" stop-color="#0D0B18" /><stop offset="50%" stop-color="#17132A" /><stop offset="100%" stop-color="#090810" />`
              : `<stop offset="0%" stop-color="#FBF7F0" /><stop offset="55%" stop-color="#F3E8D8" /><stop offset="100%" stop-color="#EADBC7" />`
          }
        </linearGradient>
      </defs>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#pbg)" />
      <rect x="48" y="48" width="${WIDTH - 96}" height="${HEIGHT - 96}" fill="none" stroke="${
    isDark ? "rgba(212,175,55,0.45)" : "rgba(184,132,80,0.4)"
  }" stroke-width="3" />
      <text x="540" y="138" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="28" font-weight="700" letter-spacing="5" fill="${
        isDark ? "#E7C967" : "#986535"
      }">${isDark ? "AURADECK" : "PAWBRIDGE"}</text>
      <text x="540" y="218" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="${
        isDark ? "#F5EDD9" : "#2A221C"
      }">${esc(title)}</text>

      <rect x="${artX - 3}" y="${artY - 3}" width="${artSize + 6}" height="${artSize + 6}" rx="44" fill="none" stroke="${
    isDark ? "rgba(212,175,55,0.35)" : "rgba(184,132,80,0.28)"
  }" stroke-width="3" />

      ${quoteLines
        .map(
          (line, idx) =>
            `<text x="540" y="${1275 + idx * 58}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="40" font-style="italic" fill="${
              isDark ? "#F5EDD9" : "#2E251F"
            }">${esc(line)}</text>`
        )
        .join("")}

      <text x="540" y="${HEIGHT - 110}" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="26" font-weight="600" fill="${
    isDark ? "rgba(231,201,103,0.82)" : "rgba(141,93,46,0.85)"
  }">${esc(footerText)}</text>
    </svg>
  `);

  mkdirSync(POSTERS_DIR, { recursive: true });
  mkdirSync(REVIEW_DIR, { recursive: true });
  const dest = path.join(POSTERS_DIR, filename);

  await sharp(svg)
    .composite([{ input: artBuf, left: artX, top: artY }])
    .png()
    .toFile(dest);

  copyFileSync(dest, path.join(REVIEW_DIR, filename));
  console.log(`Rendered ${dest}`);
}

async function main() {
  const ffmpegPath = findFfmpeg();
  console.log("Using FFmpeg:", ffmpegPath);

  if (!ONLY_BRAND || ONLY_BRAND === "pawbridge") {
    // 1. PawBridge Day 1 — Slider
  await renderSliderVideo(ffmpegPath, {
    id: "pawbridge-day1-before-after-slider",
    brand: "pawbridge",
    outPath: path.join(VIDEOS_DIR, "pawbridge-day1-before-after-slider.webm"),
    beforeImg: path.join(SAMPLES_DIR, "paw-before.jpg"),
    afterImg: path.join(SAMPLES_DIR, "paw-after-1.jpg"),
    beforeLabel: "Everyday Photo",
    afterLabel: "PawBridge Art",
    badgeText: "Over 14,200 beloved pets remembered",
    headline1: "See them bathed in",
    headline2: "golden light again.",
    domainWatermark: PAW_DOMAIN,
    captions: [
      {
        start: 0,
        end: 2.5,
        lines: ["I only had one blurry living-room", "photo left of him..."],
      },
      {
        start: 2.5,
        end: 6.2,
        lines: ["...so I turned it into how I", "imagine him now"],
      },
      {
        start: 6.2,
        end: 8.5,
        lines: ["Kept his exact ears, coat & soulful eyes"],
      },
      {
        start: 8.5,
        end: 11,
        lines: ['Comment "BRIDGE" for your free preview'],
        pill: true,
      },
    ],
  });

  // 2. PawBridge Day 2 — Tearjerker Letter Scroll
  await renderScrollVideo(ffmpegPath, {
    id: "pawbridge-day2-letter-scroll",
    brand: "pawbridge",
    outPath: path.join(VIDEOS_DIR, "pawbridge-day2-letter-scroll.webm"),
    artworkImg: path.join(SAMPLES_DIR, "paw-after-1.jpg"),
    vaultTitle: "Milo",
    vaultSubtitle: "8 HD 3000×3000px Artworks · Complete Keepsake Letter",
    sectionHeading: "A Letter Across the Sunlight",
    highlightParagraphIndex: 1,
    domainWatermark: PAW_DOMAIN,
    paragraphs: [
      {
        body: "Hey, it's me—Milo. I know the house feels a little too quiet right now, especially in the corners where I used to follow your footsteps just to make sure you weren't sneaking a snack without me.",
      },
      {
        body: "Don't worry—my legs feel light again, and there's an endless warm patch of sunlight that never moves off the grass. Even here, I still haven't outgrown stealing warm socks from the laundry basket.",
      },
      {
        body: "You gave me the kind of safety most creatures only dream of—every gentle scratch behind my ears, every whispered goodbye, and every warm hand resting on my fur.",
      },
      {
        body: "Save a spot in the sun for me, okay? I'll be waiting with a wagging tail and zero rush. — Always yours, Milo",
      },
    ],
    captions: [
      { start: 0, end: 2.4, lines: ["I thought the portrait would make me cry..."] },
      {
        start: 2.4,
        end: 7.4,
        lines: ["...then I read the line where it", "remembered his stolen socks"],
      },
      {
        start: 7.4,
        end: 11.2,
        lines: ["Every tiny habit woven into his letter"],
      },
      {
        start: 11.2,
        end: 15,
        lines: ['Want to read yours? Comment "BRIDGE"'],
        pill: true,
      },
    ],
  });

    // 3. PawBridge Day 3 — 4 Worlds Poll
    await renderPawBridgeDay3Poll(ffmpegPath);
  }

  if (!ONLY_BRAND || ONLY_BRAND === "auradeck") {
    // 4. AuraDeck Day 1 — Slider
  await renderSliderVideo(ffmpegPath, {
    id: "auradeck-day1-before-after-slider",
    brand: "auradeck",
    outPath: path.join(VIDEOS_DIR, "auradeck-day1-before-after-slider.webm"),
    beforeImg: path.join(SAMPLES_DIR, "aura-before.jpg"),
    afterImg: path.join(SAMPLES_DIR, "aura-after-1.jpg"),
    beforeLabel: "2 AM Spiral",
    afterLabel: "Your Custom Card",
    badgeText: "28,600+ bespoke cards drawn after midnight",
    headline1: "Draw an oracle card",
    headline2: "painted for tonight.",
    domainWatermark: AURA_DOMAIN,
    captions: [
      {
        start: 0,
        end: 2.5,
        lines: ["POV: It's 2:14 AM and your brain", "won't stop spiraling..."],
      },
      {
        start: 2.5,
        end: 6.2,
        lines: ["...so I turned my messy thoughts into", "a custom gold-foil oracle card"],
      },
      {
        start: 6.2,
        end: 8.6,
        lines: ["Symbol & reflection shaped from your words"],
      },
      {
        start: 8.6,
        end: 11,
        lines: ['Comment "CARD" to draw yours free tonight'],
        pill: true,
      },
    ],
  });

  // 5. AuraDeck Day 2 — THE MIRROR Scroll
  await renderScrollVideo(ffmpegPath, {
    id: "auradeck-day2-mirror-scroll",
    brand: "auradeck",
    outPath: path.join(VIDEOS_DIR, "auradeck-day2-mirror-scroll.webm"),
    artworkImg: path.join(SAMPLES_DIR, "aura-after-1.jpg"),
    vaultTitle: "The Still Water Lotus",
    vaultSubtitle: "4 HD 3000px Cards & Wallpapers · Deep Reflection",
    sectionHeading: "Deep Reflection & Guidance",
    highlightParagraphIndex: 1,
    domainWatermark: AURA_DOMAIN,
    paragraphs: [
      {
        body: "Tonight's card is The Still Water Lotus — Resting Beneath the Surface Noise. You don't have to solve the entire horizon before sunrise; the knot you are holding is asking for witness, not urgency.",
      },
      {
        heading: "THE MIRROR",
        body: "When your mind loops in the quiet hours, it is rarely because you lack answers—it is because a part of you is trying to protect your future self from regret.",
      },
      {
        heading: "THE SHIFT",
        body: "Just as water only reflects the moon once the ripples settle, your next honest move becomes unmistakable the moment you stop demanding perfection tonight.",
      },
      {
        heading: "THE GENTLE STEP",
        body: "Before tomorrow evening, take ten quiet minutes away from screens and write down one small boundary you have been postponing.",
      },
    ],
    captions: [
      { start: 0, end: 2.4, lines: ["I expected generic horoscope fluff."] },
      {
        start: 2.4,
        end: 7.4,
        lines: ["This single paragraph actually", "made my shoulders drop:"],
      },
      {
        start: 7.4,
        end: 11.2,
        lines: ["Mindfulness reflection, not clichés"],
      },
      {
        start: 11.2,
        end: 15,
        lines: ['Draw yours free · Comment "CARD"'],
        pill: true,
      },
    ],
  });

    // 6. AuraDeck Day 3 — Screenshot Draw Loop
    await renderAuraDeckDay3Screenshot(ffmpegPath);
  }

  // 7. Static 1080x1920 Posters (for Pinterest & IG Stories)
  if (!ONLY_BRAND || ONLY_BRAND === "pawbridge") {
    await renderStoryPoster({
      filename: "pawbridge-poster-sunlit-meadow.png",
      brand: "pawbridge",
      title: "Milo · Sunlit Meadow",
      artworkImg: path.join(SAMPLES_DIR, "paw-after-1.jpg"),
      quoteExcerpt:
        "Save a spot in the sun for me, okay? I'll be waiting with a wagging tail and zero rush.",
      footerText: `Always in warm light · Created with ${PAW_DOMAIN}`,
    });

    await renderStoryPoster({
      filename: "pawbridge-poster-cloud-sanctuary.png",
      brand: "pawbridge",
      title: "Cloud Sanctuary",
      artworkImg: path.join(SAMPLES_DIR, "paw-after-2.jpg"),
      quoteExcerpt:
        "Even here, I still haven't outgrown stealing warm socks from the laundry basket.",
      footerText: `Always in warm light · Created with ${PAW_DOMAIN}`,
    });
  }

  if (!ONLY_BRAND || ONLY_BRAND === "auradeck") {
    await renderStoryPoster({
      filename: "auradeck-poster-still-water-lotus.png",
      brand: "auradeck",
      title: "The Still Water Lotus",
      artworkImg: path.join(SAMPLES_DIR, "aura-after-1.jpg"),
      quoteExcerpt:
        "Water only reflects the moon once the ripples settle. You do not have to solve the whole horizon tonight.",
      footerText: `Drawn in stillness · Created with ${AURA_DOMAIN}`,
    });

    await renderStoryPoster({
      filename: "auradeck-poster-midnight-compass.png",
      brand: "auradeck",
      title: "The Midnight Compass",
      artworkImg: path.join(SAMPLES_DIR, "aura-after-2.jpg"),
      quoteExcerpt:
        "When your mind loops in the quiet hours, it is rarely because you lack answers—it is asking for witness, not urgency.",
      footerText: `Drawn in stillness · Created with ${AURA_DOMAIN}`,
    });
  }

  console.log("Promo videos and static posters rendered successfully!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
