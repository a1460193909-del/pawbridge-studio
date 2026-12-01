# AuraDeck — 14-Day English Short-Video Cold-Start Script Library

> **Brand Track:** Track B · **AuraDeck** (Custom Art Nouveau Oracle Cards & Midnight Mindfulness Reflection)
> **Positioning:** Reflective mindfulness, symbolic journaling & gilded Art Nouveau art (`$4.99` Single Deep Reading / `$9.99/mo` Sanctuary Membership)
> **Distribution Model:** 1 watermark-free `9:16` (`1080×1920`) master export → cross-posted to **Instagram Reels**, **TikTok (US/UK/CA/AU)**, **Pinterest Video Pin**, **Facebook Reels**, and **YouTube Shorts**
> **Golden Posting Window:** **21:30–00:30 EST** (late-night overthinking & quiet journaling peak)

---

## 1. Launch Find-and-Replace Placeholder Checklist

Before posting Day 1, run a global Find & Replace across this document with your live brand details:

| Placeholder Token | Replace With (Example) | Where Used |
| :--- | :--- | :--- |
| `{{AURADECK_DOMAIN}}` | `auradeck.co` | On-screen corner watermark, TikTok pre-1K bio text, Shorts pinned comments |
| `{{AURADECK_HANDLE}}` | `@auradeck.midnight` | CapCut end-card handle, cross-platform attribution |
| `{{AURADECK_BIO_URL}}` | `https://auradeck.co` | Instagram Bio link, Pinterest destination URL, ManyChat DM CTA |
| `{{MANYCHAT_KEYWORD_AURA}}` | `CARD` | IG Reels captions & video end-cards (`Comment "CARD"`) |

> **Compliance & Policy Guardrail:** Always frame AuraDeck as a **reflective mindfulness, symbolic art, and journaling ritual tool**—never claim medical diagnosis, psychological therapy, or guaranteed future prediction. This keeps all Reels, TikToks, and Pinterest Pins safe from ad/content policy flags.

---

## 2. 390px Clean Recording SOP (`?clean=1`)

Record directly from `http://localhost:3000` using **Clean Studio Recording Mode**:

1. **Viewport Setup:** Chrome/Edge DevTools (`F12` → `Ctrl+Shift+M`) at **`390 × 844`** (`DPR: 2` or `3`). Turn off Windows/macOS Night Light & HDR during capture so deep obsidian (`#0A0912`) and antique gold (`#D4AF37`) stay crisp without color banding.
2. **Navigate to:** `http://localhost:3000/auradeck?clean=1`
   - `?clean=1` persists across `Landing → /auradeck/create → /checkout/mock → /order/[id]` via `sessionStorage`.
   - Hides the `Demo Mode` header pill, hides `Switch Track` in the footer, and converts mock checkout copy into production checkout wording while keeping `COMPLIANCE_DISCLAIMER` intact.
   - To exit clean mode, open any route with `?clean=0`.
3. **Quick Sample Flow for Speed Recording:**
   - On `/auradeck/create`, tap **`Fill with a sample midnight reflection`** to auto-fill Maya's crossroads dilemma (`At a Crossroads`, `Career & Direction`).
   - Switch `How does tonight feel?` moods across recordings to generate different archetype titles (`The Midnight Compass`, `The Still Water Lotus`, `The Quiet Jasmine`, `The Gilded Threshold`, `The Lantern Anchor`).
4. **CapCut Export Settings:** `1080 × 1920` (`9:16`), `60fps` (essential for silky dark-mode scrolling), `High Bitrate`, **Export without TikTok watermark**. Place subtle corner text `{{AURADECK_DOMAIN}}` (`35% opacity` warm gold/cream) in the bottom-right safe area.

---

## 3. 14-Day Master Schedule Matrix

| Day | Phase | Video Type | Duration | Core Hook / Angle | Recording Route (`?clean=1`) | Primary KPI |
| :---: | :--- | :--- | :---: | :--- | :--- | :--- |
| **Day 1** | Hook Test | **Type 1** (Before/After Slider) | 10s | 2:14 AM spiral notes → Vintage Gold Foil oracle card | `/auradeck?clean=1` | 3s Hold ≥ 65% |
| **Day 2** | Hook Test | **Type 2** (`THE MIRROR` Scroll + Optional VO) | 14s | "Expected generic horoscope fluff... shoulders dropped" | `/order/[id]` (unlocked) | Saves / Rewatches |
| **Day 3** | Hook Test | **Type 4** (Screenshot-to-Draw Loop) | 9s | "Screenshot to see which card finds you tonight 🌙" | `/auradeck?clean=1` gallery | Comments (`CARD`) |
| **Day 4** | Conversion | **Type 3** (2 AM Ritual POV + Optional VO) | 17s | Replacing doomscrolling with a 3-min card + lock screen | `/auradeck/create` → `/order/[id]` | `$4.99` Checkouts |
| **Day 5** | Conversion | **Type 1** (Crossroads Slider · `The Midnight Compass`) | 10s | Stuck between safe job vs leap → Celestial Art Nouveau | `/auradeck?clean=1` / `/order/[id]` | 3s Hold / Clicks |
| **Day 6** | Trust Proof | **Type 5** (Comment-Reply Custom Draw) | 14s | Turning a viewer's midnight worry into a custom card | `/auradeck/create` → `/order/[id]` | Comment Volume |
| **Day 7** | Race Gate | **Type 2** (Anti-Cliché 3-Part Reading + Optional VO) | 14s | Scrolling `THE MIRROR / THE SHIFT / THE GENTLE STEP` | `/order/[id]` | Day 7 RPM Audit |
| **Day 8** | Scale-Up | **Type 1** (`Quiet Heartache` → `The Quiet Jasmine`) | 10s | `Botanical Ink & Gold` card transformation | `/auradeck/create` → `/order/[id]` | Saves & Shares |
| **Day 9** | Recurring | **Type 3** (`$9.99/mo` Sanctuary vs `$4.99` + Optional VO) | 16s | Unlimited nightly draws & all 4 decks for `$9.99/mo` | `/auradeck?clean=1` pricing → Step 2 | Membership Signups |
| **Day 10** | Algorithm | **Type 4** (4 Deck Aesthetics Poll) | 9s | Gold Foil vs Celestial vs Watercolor vs Botanical Ink | `/auradeck/create` (Step 2) | Comments / Saves |
| **Day 11** | Lead Magnet | **Type 2** (Free 20s Preview Reveal + Optional VO) | 13s | Preview custom card + opening lines free before paying | `/auradeck/create` (Step 3) | Free Preview Starts |
| **Day 12** | Trust Proof | **Type 5** (Comment-Reply #2 · `Letting Go`) | 14s | Custom draw for a viewer struggling to let go | `/auradeck/create` → `/order/[id]` | Intent Density ≥ 8/1K |
| **Day 13** | Viral Share | **Type 3** (`1080×1920` IG Story Poster + Optional VO) | 15s | "Posted this to my IG Story and got 12 DMs asking..." | `/order/[id]` (`StoryPosterGenerator`) | Story Shares & DMs |
| **Day 14** | UGC Scale | **Type 6** (Midnight Journaling Creator UGC Brief) | 15s | Aesthetic desk/candle + phone draw reaction + affiliate | Split-screen `/order/[id]` | Affiliate Conversions |

---

## 4. Day-by-Day Verbatim Production Scripts (Days 1–14)

### Day 1 — Type 1: 2:14 AM Overthinking → Custom Gold-Foil Card Slider
- **Type:** Type 1 (Before/After Slider Contrast · Core Hook)
- **Target Duration:** `10s`
- **Primary Goal:** Validate `≥ 65%` 3-second hold rate & trigger `CARD` comments
- **Recording Route:** `http://localhost:3000/auradeck?clean=1`

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.5s` | Hold slider near right/left edge showing `2 AM Spiral` (`/samples/aura-before.jpg`) in `BeforeAfterSlider`. Slow `1.0x → 1.05x` zoom. | `POV: It's 2:14 AM and your brain won't stop spiraling...` |
| `2.5s – 6.2s` | Slowly drag the gold divider handle across the frame, revealing `Your Custom Card` (`The Still Water Lotus · Vintage Gold Foil`). | `...so I turned my messy thoughts into a custom oracle card ✨` |
| `6.2s – 8.6s` | Hold on full obsidian & 24k gold-foil card, scroll gently to show `"Draw an oracle card painted for tonight."` + `Draw Your Free Preview Card`. | `Every symbol & reading painted from your exact words` |
| `8.6s – 10.0s` | Bottom text fade-in over glowing card. | `Comment "CARD" to draw yours free tonight 🌙` |

- **BGM Direction:** Deep, nocturnal lo-fi ambient piano / soft vinyl crackle with a subtle metallic chime right at `2.7s` (`70 BPM`).
- **IG Reels Caption:**
  > Journaling feels impossible when your thoughts are looping at 2 AM. Turning what's weighing on you into one quiet, gold-foil symbol slows everything down in ~20 seconds. 🕯️✨
  >
  > Preview your custom card and opening reflection completely free first.
  >
  > 👇 **Comment `"CARD"`** and I'll send the link straight to your DMs.
  >
  > #oraclecards #midnightthoughts #overthinking #mindfulnessritual #journalingaesthetic #auradeck #artnouveau
- **TikTok / YouTube Shorts Caption:**
  > POV: It's 2:14 AM and your brain won't stop spiraling... so you turn it into a custom gold-foil oracle card ✨🌙 Free preview at `{{AURADECK_DOMAIN}}`. #overthinking #oraclecard #nightritual #mindfulness #artnouveau

---

### Day 2 — Type 2: `THE MIRROR` Paragraph Scroll (Anti-Fluff Emotional Hook)
- **Type:** Type 2 (Deep Reflection Scroll · High Saves & Rewatches)
- **Target Duration:** `14s`
- **Primary Goal:** Drive high saves & prove psychological depth (not generic horoscopes)
- **Recording Route:** Complete sample draw (`Sleepless Overthinking`) via `/auradeck/create?clean=1` → land on `/order/[id]`

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.2s` | Open on unlocked `The Still Water Lotus` card + `Deep Reflection & Guidance` card header in `/order/[id]`. | `I expected generic horoscope fluff.` |
| `2.2s – 7.0s` | Scroll slowly down onto `THE MIRROR` paragraph (`"When your mind loops in the quiet hours, it is rarely because you lack answers—it is because a part of you is trying to protect your future self from regret."`). | `This single paragraph actually made my shoulders drop:` |
| `7.0s – 11.2s` | Continue smooth slow scroll into `THE SHIFT` (`"Just as water only reflects the moon once the ripples settle..."`). | `Mindfulness reflection—not fortune-cookie clichés` |
| `11.2s – 14.0s` | Hold on `THE GENTLE STEP` or `Copy` button + glowing card thumbnail. | `Draw your free preview card · Comment "CARD" 🌙` |

- **Optional AI English VO Script (Calm, hushed midnight voice, `-12%` speed, gentle breath):**
  > *"Honestly, I expected generic horoscope fluff. Then I read 'The Mirror' section—'When your mind loops in the quiet hours, it's rarely because you lack answers; a part of you is just trying to protect your future self from regret.' That one line made my shoulders drop."*
- **BGM Direction:** Ethereal nocturnal ambient synth + sparse piano notes (`65 BPM`, `-18dB` under VO).
- **IG Reels Caption:**
  > AuraDeck isn't automated fortune-telling—it's a quiet mindfulness reflection shaped around the exact knot on your mind tonight. 🌊✨
  >
  > Preview your card and opening lines free in ~20 seconds before unlocking the full 3-part reading (`The Mirror`, `The Shift`, `The Gentle Step`) + phone lock-screen crops.
  >
  > 👇 **Comment `"CARD"`** to try yours tonight.
  >
  > #selfreflection #midnightjournaling #mindfulness #oracledeck #emotionalclarity #overthinkingrelief
- **TikTok / YouTube Shorts Caption:**
  > I expected generic horoscope fluff. This single paragraph actually made my shoulders drop 🌙✨ Draw a free preview at `{{AURADECK_DOMAIN}}`. #mindfulness #overthinking #journaling #oraclecards

---

### Day 3 — Type 4: Screenshot-to-Draw Tonight's Oracle Card (Interactive Loop)
- **Type:** Type 4 (Pause/Screenshot Game · Algorithm Reach Booster)
- **Target Duration:** `9s`
- **Primary Goal:** Skyrocket replays + comments reporting which card users caught
- **Recording Route:** `/auradeck?clean=1` gallery + `/samples/aura-after-1.jpg`, `aura-after-2.jpg`, `aura-after-3.jpg`

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.2s` | Show dark-gold AuraDeck hero preview card pulsing gently. | `Screenshot to see which card finds you tonight 🌙✨` |
| `2.2s – 7.2s` | Rapid `0.15s` flash-cut loop cycling between: `The Still Water Lotus` (`Vintage Gold Foil`), `The Midnight Compass` (`Celestial Filigree`), `The Quiet Jasmine` (`Botanical Ink`), and `The Lantern Anchor` (cropped alternate gold frame). | `Pause / Screenshot now 👇` *(small floating prompt)* |
| `7.2s – 9.0s` | Freeze cleanly on obsidian gold text end-card. | `Drop your card below ↓ Want one painted for YOUR situation? Comment "CARD"` |

- **BGM Direction:** Rhythmic mystical lo-fi harp / ticking soft clock beat (`110 BPM` sync for fast card cuts).
- **IG Reels Caption:**
  > Which card did you catch tonight? Tell me in the comments—and if you're sitting with a specific question or 2 AM dilemma, let AuraDeck paint a one-of-a-kind card from your actual words. 🕯️🌙
  >
  > 👇 **Comment `"CARD"`** for the free preview link.
  >
  > #pickacard #oraclecard #midnightaesthetic #mindfulness #tarotaesthetic #journalingprompts
- **TikTok / YouTube Shorts Caption:**
  > Screenshot to see which card finds you tonight 🌙✨ Want one painted specifically for YOUR situation? `{{AURADECK_DOMAIN}}` (link in bio). #pickacard #oraclecards #mindfulness #lateatnight

---

### Day 4 — Type 3: Replacing 2 AM Doomscrolling with a 3-Minute Ritual (`$4.99`)
- **Type:** Type 3 (Nightly Ritual POV + Lock-Screen Wallpaper · First Paid Conversion Push)
- **Target Duration:** `17s`
- **Primary Goal:** Show complete 3-step ritual + lock-screen wallpaper crop for `$4.99` impulse unlock
- **Recording Route:** `http://localhost:3000/auradeck/create?clean=1` → `/checkout/mock` → `/order/[id]`

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.8s` | Step 1 (`/auradeck/create?clean=1`): Tap `Fill with a sample midnight reflection` + select `Sleepless Overthinking` pill. | `Replacing 2 AM doomscrolling with a 3-minute ritual 🕯️` |
| `2.8s – 6.2s` | Step 2: Select `Career & Direction`, tap `Vintage Gold Foil`, tap `Generate Free Preview`. | `1. Pour out your messy thoughts · 2. Pick your deck aesthetic` |
| `6.2s – 9.8s` | Step 3: Preview appears (`The Midnight Compass`) + blurred reading lock (`+3 more paragraphs locked`), select `Single Deep Reading · $4.99`. | `Preview free in 20s — $4.99 to unlock full reading & wallpapers` |
| `9.8s – 14.0s` | `/order/[id]`: Show 4 HD assets (`Master Oracle Card`, `Phone Lock-Screen Wallpaper`, `Reflective Alternate Edition`, `Keepsake Altar Print`) + tap `Save HD`. | `Includes 3 matched phone lock-screen wallpapers + full reflection` |
| `14.0s – 17.0s` | Quick mockup/cut showing the gold-foil artwork as an iPhone lock screen. | `Comment "CARD" to try tonight's ritual free ✨` |

- **Optional AI English VO Script (Calm, intimate evening-routine tone):**
  > *"Instead of scrolling until two thirty in the morning, I've been doing this three-minute ritual. You type whatever's keeping you awake, pick a gold-foil or watercolor aesthetic, and preview your custom oracle card free. Unlocking the full three-part reflection and lock-screen wallpapers is less than a coffee at four ninety-nine."*
- **BGM Direction:** Warm ambient rain + soft acoustic Rhodes piano (`72 BPM`).
- **IG Reels Caption:**
  > Trade 45 minutes of 2 AM doomscrolling for one 3-minute grounding ritual. 🕯️✨
  >
  > For `$4.99` (less than a late-night coffee—and free to preview first), you get:
  > • Custom 3000px zero-text-clutter Art Nouveau card
  > • 3 matched phone lock-screen wallpaper cuts
  > • Complete 3-part reflection (`The Mirror`, `The Shift`, `The Gentle Step`)
  >
  > 👇 **Comment `"CARD"`** for the direct link.
  >
  > #nightroutine #doomscrolling #2amthoughts #mindfulnessritual #lockscreenaesthetic #auradeck
- **TikTok / YouTube Shorts Caption:**
  > Replacing 2 AM doomscrolling with a 3-minute custom oracle card & wallpaper ritual ($4.99, free preview first) 🌙✨ `{{AURADECK_DOMAIN}}`. #nightroutine #mindfulness #overthinking #oraclecard

---

### Day 5 — Type 1: `At a Crossroads` Slider (`The Midnight Compass`)
- **Type:** Type 1 (Before/After Slider Contrast · Career & Life Decisions)
- **Target Duration:** `10s`
- **Primary Goal:** Attract seekers facing job/move/relationship crossroads
- **Recording Route:** `http://localhost:3000/auradeck?clean=1` (or custom `At a Crossroads` draw paired with `/samples/aura-after-2.jpg`)

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.5s` | Show `2 AM Spiral` before-image (or typed dilemma: *"Torn between staying safe vs taking a leap"*). | `When you're stuck at a crossroads and everyone has an opinion...` |
| `2.5s – 6.5s` | Drag `BeforeAfterSlider` smoothly across to reveal `The Midnight Compass · Celestial Filigree` (`/samples/aura-after-2.jpg`). | `...pull a card shaped around YOUR quiet voice ✨` |
| `6.5s – 10.0s` | Hold on `Celestial Art Nouveau` indigo-and-gold filigree border + `Draw Your Free Preview Card` CTA. | `Free preview in 20s · Comment "CARD" 🧭` |

- **BGM Direction:** Moody cinematic cello + soft chime (`76 BPM`).
- **IG Reels Caption:**
  > Sometimes you don't need ten more pieces of advice—you just need one quiet mirror to hear what you already know. 🧭✨
  >
  > 👇 **Comment `"CARD"`** to draw a free preview card around whatever crossroads you're facing tonight.
  >
  > #crossroads #careerclarity #decisionfatigue #mindfulness #oraclecards #celestialart
- **TikTok / YouTube Shorts Caption:**
  > Stuck between a safe path and a leap? Draw a card shaped around your own thoughts first 🧭✨ `{{AURADECK_DOMAIN}}`. #crossroads #overthinking #mindfulness #oracledeck

---

### Day 6 — Type 5: Comment-Reply Custom Card Draw (Viewer Dilemma)
- **Type:** Type 5 (Native Comment-Reply Social Proof)
- **Target Duration:** `14s`
- **Primary Goal:** Turn comment section into an interactive sanctuary & spike DMs
- **Recording Route:** `/auradeck/create?clean=1` → `/order/[id]` (using a real comment from Days 1–5 or a realistic crossroads dilemma)

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.5s` | Native Comment Reply sticker over `/auradeck/create?clean=1` Step 1 textarea. | `Replying to @[viewer]: Drawing a card for your quiet leap 🌙` |
| `2.5s – 6.0s` | Fast-type their feeling into Step 1, select `Ready for a New Chapter` + `Inner Peace` + `Celestial Art Nouveau`. | `Wove their exact question into a Celestial Art Nouveau draw` |
| `6.0s – 10.8s` | Reveal unlocked card in `/order/[id]` + scroll across opening line `"You don't have to solve the entire horizon before sunrise..."`. | `Card drawn: The Gilded Threshold ✨` |
| `10.8s – 14.0s` | Show `1080×1920` Story Poster preview. | `Want yours next? Drop a 🌙 below or comment "CARD"` |

- **BGM Direction:** Soft celestial piano & harp arpeggio (`74 BPM`).
- **IG Reels Caption:**
  > Drew tonight's card for a comment about starting over in a new city. 🌙✨
  >
  > Drop a short feeling in the comments if you want me to draw one for a future video—or **comment `"CARD"`** to draw your own free preview privately in 20 seconds (auto-deletes after 7 days).
  >
  > #pickacard #newchapter #mindfulness #artnouveau #oraclecard #selfreflection
- **TikTok / YouTube Shorts Caption:**
  > Drawing a custom Art Nouveau oracle card for a viewer starting a new chapter 🌙✨ Try your own free preview at `{{AURADECK_DOMAIN}}`. #oraclecards #newchapter #mindfulness

---

### Day 7 — Type 2: Inside the 3-Part Reflection (`Mirror → Shift → Gentle Step`)
- **Type:** Type 2 (Product Depth & Privacy Proof · Day 7 Race Gate)
- **Target Duration:** `14s`
- **Primary Goal:** Maximize Day 7 checkout conversion & RPM with full clarity on what `$4.99` unlocks
- **Recording Route:** `/order/[id]` on `http://localhost:3000` (`?clean=1` active)

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.4s` | Open on `Deep Reflection & Guidance` card in `/order/[id]` with gold artwork thumbnail above. | `What actually happens after you draw an AuraDeck card:` |
| `2.4s – 5.6s` | Highlight `THE MIRROR` section heading. | `1. THE MIRROR — Names the unspoken tension` |
| `5.6s – 8.8s` | Smooth scroll to `THE SHIFT` section heading. | `2. THE SHIFT — Gently reframes the spiral` |
| `8.8s – 11.8s` | Smooth scroll to `THE GENTLE STEP` + `Private vault auto-deletes...` strip. | `3. THE GENTLE STEP — One calm 24h action 🔒 7-day privacy` |
| `11.8s – 14.0s` | Hold on `4 HD Artworks` grid (`3000×3000px`). | `Preview free first · Comment "CARD" 🌙` |

- **Optional AI English VO Script (Measured, grounded, reassuring voice):**
  > *"Every AuraDeck draw walks you through three grounded steps: The Mirror names what you're actually carrying, The Shift loosens the all-or-nothing spiral, and The Gentle Step gives you one realistic thing to do tomorrow—all kept private and auto-deleted after seven days."*
- **BGM Direction:** Warm minimalist cello & ambient pad (`68 BPM`).
- **IG Reels Caption:**
  > Not vague fortune-telling—a structured 3-part mindfulness reflection paired with museum-grade Art Nouveau art you can set as your lock screen. 🔒✨
  >
  > Your personal thoughts are never shown publicly and automatically purge after 7 days.
  >
  > 👇 **Comment `"CARD"`** to try your free 20-second preview tonight.
  >
  > #journaling #mindfulness #selfreflection #mentalclarity #oracledeck #artnouveau
- **TikTok / YouTube Shorts Caption:**
  > The Mirror → The Shift → The Gentle Step: how one 3-minute draw quiets 2 AM overthinking 🌙✨ `{{AURADECK_DOMAIN}}`. #mindfulness #journaling #overthinking

---

### Day 8 — Type 1: `Quiet Heartache` → `The Quiet Jasmine · Botanical Ink`
- **Type:** Type 1 (Before/After Contrast · Heartache & Letting Go Niche)
- **Target Duration:** `10s`
- **Primary Goal:** Capture the `Love & Connection` / `Letting Go` emotional segment
- **Recording Route:** `/auradeck/create?clean=1` (`Quiet Heartache` + `Botanical Ink & Gold`) → `/order/[id]` showing `/samples/aura-after-3.jpg`

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.5s` | Show `Quiet Heartache` pill tapped + dim midnight notes aesthetic. | `When you miss someone you can't text at midnight...` |
| `2.5s – 6.5s` | Smooth wipe/slider transition revealing `The Quiet Jasmine · Botanical Ink` (`/samples/aura-after-3.jpg`). | `...give your feelings somewhere quiet to land 🌿✨` |
| `6.5s – 10.0s` | Scroll gently to opening line `"Tenderness That Outlasts the Night"`. | `Style: Botanical Ink & Gold · Comment "CARD"` |

- **BGM Direction:** Gentle solo piano + subtle acoustic ambiance (`66 BPM`).
- **IG Reels Caption:**
  > For the nights when you're carrying quiet heartache and don't want to bother anyone at 1 AM. 🌿🕯️
  >
  > Card archetype: **The Quiet Jasmine** (*Botanical Ink & Gold*).
  >
  > 👇 **Comment `"CARD"`** for your free preview link.
  >
  > #lettinggo #quietheartache #midnightthoughts #botanicalart #oraclecard #healingjourney
- **TikTok / YouTube Shorts Caption:**
  > For the nights you're carrying quiet heartache and don't want to text anyone at 1 AM 🌿🕯️ `{{AURADECK_DOMAIN}}`. #lettinggo #heartache #mindfulness #botanicalart

---

### Day 9 — Type 3: Sanctuary Membership (`$9.99/mo`) vs `$4.99` Single Draw
- **Type:** Type 3 (Recurring Revenue Value Anchor + Optional VO)
- **Target Duration:** `16s`
- **Primary Goal:** Convert repeat journalers into `$9.99/mo` `Sanctuary Membership` (`Founding Rate`)
- **Recording Route:** `http://localhost:3000/auradeck?clean=1` (Pricing cards) → `/auradeck/create?clean=1` (4 decks in Step 2)

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 3.0s` | Hold on Step 3 / Landing pricing cards comparing `Single Deep Reading ($4.99)` vs `Sanctuary Membership ($9.99/mo · Founding Rate)`. | `Draw 1 custom card for $4.99... or unlock the whole ritual for $9.99/mo` |
| `3.0s – 8.0s` | Rapidly tap through all 4 `artStyles` swatches in Step 2 (`Vintage Gold Foil`, `Celestial Art Nouveau`, `Ethereal Watercolor`, `Botanical Ink & Gold`). | `Unlimited custom cards & wallpapers across all 4 decks` |
| `8.0s – 13.0s` | Scroll across `/samples/aura-after-1.jpg`, `aura-after-2.jpg`, `aura-after-3.jpg` in `Artwork Gallery`. | `My new nightly screen-off journaling habit 🌙` |
| `13.0s – 16.0s` | Highlight `"Cancel anytime in 1 click"` under `$9.99/mo` card. | `Try your first card free first · Comment "CARD" ✨` |

- **Optional AI English VO Script (Warm, practical lifestyle tone):**
  > *"You can always start with a single custom draw for four ninety-nine—or preview your first card completely free. But if you journal every week like I do, the Sanctuary Founding Rate is nine ninety-nine a month for unlimited custom oracle cards, all four Art Nouveau decks, and lock-screen wallpapers, cancelable in one click."*
- **BGM Direction:** Clean modern lo-fi chillhop (`84 BPM`).
- **IG Reels Caption:**
  > Preview free anytime. Unlock one deep reading for `$4.99`, or grab the **Sanctuary Membership Founding Rate (`$9.99/mo`, cancel in 1 click)** for unlimited nightly draws, journaling reflections & HD lock-screen wallpapers across all 4 decks. 🌙✨
  >
  > 👇 **Comment `"CARD"`** to draw your first preview free.
  >
  > #journalinghabit #mindfulnessapp #oraclecards #artnouveau #selfcare #nightritual
- **TikTok / YouTube Shorts Caption:**
  > Unlimited custom Art Nouveau oracle cards & lock-screen wallpapers for $9.99/mo (or $4.99 single draw, free preview first) 🌙 `{{AURADECK_DOMAIN}}`. #journaling #oracledeck #mindfulness

---

### Day 10 — Type 4: "Pick Your Deck Aesthetic" 4-Style Poll
- **Type:** Type 4 (Aesthetic Discovery Poll · High Saves for Lock-Screen Seekers)
- **Target Duration:** `9s`
- **Primary Goal:** Capture Art Nouveau / Dark Academia / Witchy-Minimalist aesthetics audience
- **Recording Route:** `http://localhost:3000/auradeck/create?clean=1` (Step 2 `Choose Visual Style`) + `sampleGallery`

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.0s` | Show the 2×2 `Choose Visual Style` swatch grid in Step 2. | `Which deck aesthetic matches your energy tonight? 🕯️` |
| `2.0s – 3.7s` | Full-frame `Vintage Gold Foil` (`/samples/aura-after-1.jpg`). | `1. Vintage Gold Foil (Obsidian & 24k Gold)` |
| `3.7s – 5.4s` | Full-frame `Celestial Art Nouveau` (`/samples/aura-after-2.jpg`). | `2. Celestial Art Nouveau (Mucha Starlight)` |
| `5.4s – 7.1s` | Full-frame `Botanical Ink & Gold` (`/samples/aura-after-3.jpg`). | `3. Botanical Ink & Gold (Nocturnal Flora)` |
| `7.1s – 9.0s` | Highlight `Ethereal Watercolor` swatch (`Moonlit Plum & Gilded Halo`). | `4. Ethereal Watercolor · Vote 1–4 or comment "CARD" ✨` |

- **BGM Direction:** Dreamy dark-academia violin/piano (`88 BPM`) with crisp beat cuts.
- **IG Reels Caption:**
  > Pick your aesthetic (`1–4`): Vintage Gold Foil, Celestial Art Nouveau, Botanical Ink, or Ethereal Watercolor? 🖤✨
  >
  > Zero messy AI text on the card face—every artwork renders cleanly for framing or your phone lock screen.
  >
  > 👇 **Comment `"CARD"`** to generate yours free.
  >
  > #darkacademia #artnouveau #oracleart #goldfoil #wallpaper #aesthetic
- **TikTok / YouTube Shorts Caption:**
  > 4 custom oracle deck aesthetics (zero text clutter on the art) 1–4 🖤✨ Try yours free at `{{AURADECK_DOMAIN}}`. #artnouveau #darkacademia #oraclecards #wallpapers

---

### Day 11 — Type 2: Zero-Risk Free 20s Preview Reveal
- **Type:** Type 2 (Friction-Removal Walkthrough + Optional VO)
- **Target Duration:** `13s`
- **Primary Goal:** Lift Step 1 → Step 3 free preview completion above `35%`
- **Recording Route:** `http://localhost:3000/auradeck/create?clean=1` (Step 3 Loading → `Free Preview Ready`)

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.5s` | Record `"Drawing your custom oracle card... Weaving your reflection into gilded Art Nouveau symbolism."` pulse loader. | `No account or credit card needed to see your card first...` |
| `2.5s – 6.8s` | Reveal `Free Preview Ready` + watermarked `720px` card + opening 2 sentences under `Deep Reflection & Guidance`. | `In ~20 seconds you see your custom card + opening lines FREE` |
| `6.8s – 10.5s` | Scroll down to frosted blur lock (`+3 more paragraphs locked`) and `Launch rate reserved 14:58` strip. | `Only pay $4.99 if the card actually resonates with you` |
| `10.5s – 13.0s` | Tap `Single Deep Reading` tier button. | `Comment "CARD" to test yours free tonight 🌙` |

- **Optional AI English VO Script (Clear, reassuring voice):**
  > *"You don't even have to enter a card or create an account to try it. Type what's on your mind, wait twenty seconds, and you'll see your custom card preview and opening reflection completely free. You only unlock the watermark-free HD version if it genuinely resonates."*
- **BGM Direction:** Soft ambient bells + warm Rhodes (`76 BPM`).
- **IG Reels Caption:**
  > Test it free before spending `$1`. Type what's keeping you awake, wait ~20 seconds, and preview your custom card + opening reflection with zero commitment. 🌙
  >
  > 👇 **Comment `"CARD"`** for the link.
  >
  > #mindfulness #oraclecards #trybeforeyoubuy #journaling #latenightthoughts
- **TikTok / YouTube Shorts Caption:**
  > Preview your custom oracle card + opening reflection FREE in 20s with zero signup 🌙✨ `{{AURADECK_DOMAIN}}`. #oraclecards #mindfulness #nightthoughts

---

### Day 12 — Type 5: Comment-Reply #2 (`Letting Go` Focus Draw)
- **Type:** Type 5 (Comment-Reply Case Study)
- **Target Duration:** `14s`
- **Primary Goal:** Show personalization accuracy across emotional focus areas (`Letting Go`)
- **Recording Route:** `/auradeck/create?clean=1` → `/order/[id]`

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.5s` | Comment sticker: *"How do I stop replaying a conversation from months ago?"* over Step 1. | `Replying to @[viewer]: Drawing a card for "Letting Go" 🕯️` |
| `2.5s – 6.0s` | Select mood `Seeking Grounding` → Step 2 `Letting Go` + `Vintage Gold Foil`. | `Focus Area: Letting Go · Seeking Grounding` |
| `6.0s – 10.8s` | Reveal `The Lantern Anchor` reading in `/order/[id]`, scroll slowly across `THE SHIFT` paragraph. | `Reading: "Returning Home to Your Own Breath"` |
| `10.8s – 14.0s` | Show `Phone Lock-Screen Wallpaper` asset in `HD Collection (4)`. | `Comment "CARD" to draw yours for tonight ✨` |

- **BGM Direction:** Gentle midnight ambient guitar (`70 BPM`).
- **IG Reels Caption:**
  > Replaying old conversations at midnight steals peace from tomorrow. Drawn for a viewer practicing **Letting Go**. 🕯️✨
  >
  > 👇 **Comment `"CARD"`** for your free 20-second preview.
  >
  > #lettinggo #overthinking #mindfulness #grounding #oraclecards #emotionalpeace
- **TikTok / YouTube Shorts Caption:**
  > Replying to a viewer stuck replaying old conversations at 1 AM 🕯️✨ Draw your free preview at `{{AURADECK_DOMAIN}}`. #lettinggo #overthinking #mindfulness

---

### Day 13 — Type 3: `1080×1920` Story Poster Viral Share Loop
- **Type:** Type 3 (Social Proof & Organic Referral Feature Demo + Optional VO)
- **Target Duration:** `15s`
- **Primary Goal:** Showcase `1-Tap 1080×1920 Share Poster` (`StoryPosterGenerator`) to spark organic user reposts
- **Recording Route:** `/order/[id]` (`?clean=1` active) → tap `Generate & Save Story Poster`

| Time | Screen / UI Action (390px Capture) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 2.8s` | Show `1-Tap 1080×1920 Share Poster` card inside `/order/[id]` (`Instagram Story & TikTok Ready`). | `I shared my custom oracle poster to my IG Story last night...` |
| `2.8s – 7.5s` | Tap `Generate & Save Story Poster` → show `Rendering 1080×1920 Poster...` → show the crisp exported PNG (gold frame, card art, quote excerpt, `"Drawn in stillness"`). | `...and got 12 DMs asking where I made it 👀✨` |
| `7.5s – 12.0s` | Cut back to `/auradeck?clean=1` hero `BeforeAfterSlider` + `"28,600+ bespoke cards drawn after midnight"`. | `3000px art + lock screen + Story poster in 1 tap` |
| `12.0s – 15.0s` | Hold on glowing exported Story Poster. | `Comment "CARD" to make yours tonight 🌙` |

- **Optional AI English VO Script (Conversational, aesthetic-focused voice):**
  > *"Every unlocked reading comes with a one-tap 1080-by-1920 Instagram Story poster—framed in antique gold with your card and a quote from your reflection. I posted mine before bed and woke up to twelve DMs asking what app made it."*
- **BGM Direction:** Aesthetic lo-fi electronic / atmospheric chill (`82 BPM`).
- **IG Reels Caption:**
  > Every unlock includes a **1-Tap 1080×1920 Story Poster** combining your custom artwork with your favorite quote excerpt—ready for IG Stories, Pinterest, or your phone wallpaper. ✨🖤
  >
  > 👇 **Comment `"CARD"`** to preview your card free first.
  >
  > #igstoryaesthetic #oraclecards #artnouveau #wallpaperaesthetic #mindfulness #auradeck
- **TikTok / YouTube Shorts Caption:**
  > Built-in 1-tap 1080×1920 Story Poster + 3 lock-screen wallpapers with every custom card ✨🌙 `{{AURADECK_DOMAIN}}`. #oraclecards #artnouveau #aesthetic #mindfulness

---

### Day 14 — Type 6: Micro-Creator Midnight Journaling UGC Brief
- **Type:** Type 6 (Creator UGC / Lemon Squeezy 30–40% Affiliate Scale-Up)
- **Target Duration:** `15s`
- **Primary Goal:** Onboard journaling/tarot-aesthetic/mindfulness micro-creators (`5K–50K`) for Week 2 scale
- **Recording Route:** Split-screen or aesthetic desk POV (Top: candle + journal + phone; Bottom: `/auradeck/create?clean=1` → `/order/[id]`)

| Time | Screen / UI Action (9:16 Split or Over-the-Shoulder) | On-Screen English Text Overlay |
| :--- | :--- | :--- |
| `0.0s – 3.0s` | Cozy desk lamp / tea / journal setup with phone open to `/auradeck?clean=1`. | `My new favorite 11 PM wind-down ritual when journaling feels heavy 🕯️` |
| `3.0s – 8.5s` | Creator reads `THE MIRROR` & `THE SHIFT` aloud/silently and nods; screen shows `The Still Water Lotus` lock screen applied. | `Turns your messy thoughts into a custom Art Nouveau card + reflection` |
| `8.5s – 12.5s` | Show `Single Deep Reading ($4.99)` / `Sanctuary ($9.99/mo)` + `StoryPosterGenerator` export. | `Free preview in 20s · No fortune-telling fluff` |
| `12.5s – 15.0s` | Soft pan to phone lock screen on desk. | `Comment "CARD" or tap link in bio ✨ #affiliate` |

- **IG Reels Caption (for Brand Repost / Creator Collab):**
  > Big thanks to `@[creator_handle]` for sharing their 11 PM wind-down ritual with **AuraDeck**. 🕯️🌙
  >
  > 👇 **Comment `"CARD"`** for your free 20-second preview. *(Journaling & mindfulness creators: DM `"PARTNER"` for 35–40% recurring Lemon Squeezy affiliate commission!)*
  >
  > #nightritual #journalingcommunity #mindfulness #oraclecards #ugccreator #artnouveau
- **TikTok / YouTube Shorts Caption:**
  > My 11 PM wind-down ritual when my mind won't shut off 🕯️🌙 Free preview at `{{AURADECK_DOMAIN}}`. #nightroutine #journaling #mindfulness #oraclecards
