/**
 * Generates cohesive high-aesthetic sample artwork variants for Mock/Demo mode
 * using the real AI-generated master photos in public/samples/ via sharp.
 */
import path from "path";
import sharp from "sharp";

const SAMPLES_DIR = path.join(process.cwd(), "public", "samples");

function buildGlowOverlay(width, height, stops, extraElements = "") {
  const stopSvg = stops
    .map(
      (s) =>
        `<stop offset="${s.offset}" stop-color="${s.color}" stop-opacity="${s.opacity}" />`
    )
    .join("");
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <radialGradient id="sun" cx="25%" cy="18%" r="85%">
          ${stopSvg}
        </radialGradient>
        <linearGradient id="vignette" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FFE6B8" stop-opacity="0.22" />
          <stop offset="55%" stop-color="#FFF5E1" stop-opacity="0.04" />
          <stop offset="100%" stop-color="#3B2512" stop-opacity="0.28" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#sun)" />
      <rect width="100%" height="100%" fill="url(#vignette)" />
      ${extraElements}
    </svg>
  `);
}

async function run() {
  const pawSrc = path.join(SAMPLES_DIR, "paw-before.jpg");
  const auraSrc1 = path.join(SAMPLES_DIR, "aura-after-1.jpg");
  const auraSrc2 = path.join(SAMPLES_DIR, "aura-after-2.jpg");

  const size = 1024;

  // 1. paw-after-1: Sunlit Golden Hour Wildflower Meadow Glow
  const sunbeams = `
    <g opacity="0.32">
      <polygon points="0,0 380,0 760,1024 220,1024" fill="#FFF3CF" />
      <polygon points="480,0 720,0 1024,780 680,1024" fill="#FFD996" />
    </g>
    <g fill="#FFF7DF" opacity="0.68">
      <circle cx="160" cy="210" r="8" />
      <circle cx="840" cy="180" r="11" />
      <circle cx="770" cy="340" r="6" />
      <circle cx="240" cy="680" r="7" />
      <circle cx="880" cy="610" r="9" />
      <circle cx="620" cy="150" r="5" />
    </g>
    <rect x="28" y="28" width="968" height="968" rx="34" fill="none" stroke="rgba(255,244,218,0.55)" stroke-width="3" />
  `;
  await sharp(pawSrc)
    .resize(size, size, { fit: "cover" })
    .modulate({ brightness: 1.12, saturation: 1.38, hue: 8 })
    .tint({ r: 255, g: 229, b: 185 })
    .composite([
      {
        input: buildGlowOverlay(
          size,
          size,
          [
            { offset: "0%", color: "#FFF3CC", opacity: 0.62 },
            { offset: "45%", color: "#F6BE78", opacity: 0.24 },
            { offset: "100%", color: "#C98B4B", opacity: 0.12 },
          ],
          sunbeams
        ),
        blend: "screen",
      },
    ])
    .jpeg({ quality: 92 })
    .toFile(path.join(SAMPLES_DIR, "paw-after-1.jpg"));

  // 2. paw-after-2: Rainbow Bridge Cloud Sanctuary (Pastel Sunset + Soft Prism Arch)
  const rainbowArch = `
    <path d="M -80 540 Q 512 40 1104 540" fill="none" stroke="#FFAE9E" stroke-width="44" opacity="0.24" />
    <path d="M -80 580 Q 512 80 1104 580" fill="none" stroke="#FFE19E" stroke-width="44" opacity="0.24" />
    <path d="M -80 620 Q 512 120 1104 620" fill="none" stroke="#B6E3FF" stroke-width="44" opacity="0.22" />
    <ellipse cx="180" cy="940" rx="320" ry="130" fill="#FFF4EB" opacity="0.45" />
    <ellipse cx="820" cy="960" rx="340" ry="140" fill="#FFE8DC" opacity="0.42" />
  `;
  await sharp(pawSrc)
    .resize(size, size, { fit: "cover" })
    .modulate({ brightness: 1.14, saturation: 1.24, hue: -8 })
    .composite([
      {
        input: buildGlowOverlay(
          size,
          size,
          [
            { offset: "0%", color: "#FFE6EC", opacity: 0.52 },
            { offset: "50%", color: "#FFD9B3", opacity: 0.28 },
            { offset: "100%", color: "#B5D5F5", opacity: 0.25 },
          ],
          rainbowArch
        ),
        blend: "screen",
      },
    ])
    .jpeg({ quality: 92 })
    .toFile(path.join(SAMPLES_DIR, "paw-after-2.jpg"));

  // 3. paw-after-3: Golden Hour 35mm Garden Path (Warm Nostalgic Film Bokeh)
  const bokeh = `
    <g fill="#FFE4A8" opacity="0.48">
      <circle cx="140" cy="140" r="56" />
      <circle cx="900" cy="210" r="74" />
      <circle cx="820" cy="840" r="62" />
      <circle cx="180" cy="860" r="44" />
    </g>
  `;
  await sharp(pawSrc)
    .resize(size, size, { fit: "cover" })
    .modulate({ brightness: 1.06, saturation: 1.45, hue: 14 })
    .linear(1.08, -10)
    .composite([
      {
        input: buildGlowOverlay(
          size,
          size,
          [
            { offset: "0%", color: "#FFD07F", opacity: 0.45 },
            { offset: "60%", color: "#E89B4F", opacity: 0.18 },
            { offset: "100%", color: "#4A2E14", opacity: 0.14 },
          ],
          bokeh
        ),
        blend: "soft-light",
      },
    ])
    .jpeg({ quality: 92 })
    .toFile(path.join(SAMPLES_DIR, "paw-after-3.jpg"));

  // 4. paw-after-4: Twilight Firefly Keepsake
  const fireflies = `
    <g fill="#FFE28A" opacity="0.85">
      <circle cx="150" cy="280" r="7" />
      <circle cx="240" cy="180" r="5" />
      <circle cx="820" cy="240" r="8" />
      <circle cx="890" cy="420" r="6" />
      <circle cx="740" cy="170" r="4" />
      <circle cx="190" cy="740" r="6" />
      <circle cx="850" cy="760" r="7" />
    </g>
    <g fill="#FFC966" opacity="0.22">
      <circle cx="150" cy="280" r="30" />
      <circle cx="820" cy="240" r="36" />
      <circle cx="850" cy="760" r="32" />
    </g>
  `;
  await sharp(pawSrc)
    .resize(size, size, { fit: "cover" })
    .modulate({ brightness: 0.92, saturation: 1.25, hue: -18 })
    .composite([
      {
        input: buildGlowOverlay(
          size,
          size,
          [
            { offset: "0%", color: "#36467A", opacity: 0.45 },
            { offset: "55%", color: "#1E2542", opacity: 0.25 },
            { offset: "100%", color: "#141224", opacity: 0.55 },
          ],
          fireflies
        ),
        blend: "overlay",
      },
    ])
    .jpeg({ quality: 92 })
    .toFile(path.join(SAMPLES_DIR, "paw-after-4.jpg"));

  // 5. aura-before: Moody 2 AM Overthinking Desk Illustration (clean atmospheric "Before" visual)
  const auraBeforeSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <radialGradient id="lamp" cx="50%" cy="38%" r="65%">
          <stop offset="0%" stop-color="#332D3F" />
          <stop offset="55%" stop-color="#1A1724" />
          <stop offset="100%" stop-color="#0D0B12" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#lamp)" />
      <!-- Minimalist 2 AM Journal Note Card -->
      <rect x="130" y="190" width="764" height="644" rx="28" fill="#1F1C2A" stroke="rgba(255,255,255,0.09)" stroke-width="2" />
      <text x="190" y="280" fill="#8D86A3" font-family="sans-serif" font-size="24" letter-spacing="4">02:14 AM · NOTES</text>
      <line x1="190" y1="312" x2="834" y2="312" stroke="rgba(255,255,255,0.08)" stroke-width="2" />
      <text x="190" y="405" fill="#D2CCE0" font-family="Georgia, serif" font-size="42">“Why can't I quiet my</text>
      <text x="190" y="468" fill="#D2CCE0" font-family="Georgia, serif" font-size="42">mind tonight?</text>
      <text x="190" y="565" fill="#9A93B0" font-family="Georgia, serif" font-size="34">Stay where it's safe, or finally</text>
      <text x="190" y="618" fill="#9A93B0" font-family="Georgia, serif" font-size="34">step into what's next...”</text>
      <rect x="190" y="705" width="210" height="44" rx="22" fill="rgba(255,255,255,0.06)" />
      <text x="295" y="734" text-anchor="middle" fill="#A69DB8" font-family="sans-serif" font-size="20">Sleepless Spiral</text>
    </svg>
  `);
  await sharp(auraBeforeSvg)
    .jpeg({ quality: 92 })
    .toFile(path.join(SAMPLES_DIR, "aura-before.jpg"));

  // 6. aura-after-3: Ethereal Twilight Plum Botanical Edition derived from aura-after-2
  await sharp(auraSrc2)
    .resize(size, size, { fit: "cover" })
    .modulate({ brightness: 1.05, saturation: 1.18, hue: 28 })
    .jpeg({ quality: 92 })
    .toFile(path.join(SAMPLES_DIR, "aura-after-3.jpg"));

  // Ensure aura-after-1 and aura-after-2 are standardized square crisp sizes if needed
  await sharp(auraSrc1)
    .resize(size, size, { fit: "cover" })
    .jpeg({ quality: 92 })
    .toFile(path.join(SAMPLES_DIR, "aura-after-1-opt.jpg"));

  console.log("Generated all derived sample assets in public/samples/");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
