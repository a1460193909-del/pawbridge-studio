# Project Echo & Oracle — PawBridge & AuraDeck

Mobile-First (390px viewport priority) dual-track **AI Emotional Visualization & Healing Micro-SaaS** built with **Next.js 15 (App Router) + Tailwind CSS v4 + TypeScript**.

- **Track A — PawBridge (`/pawbridge`)**: Pet Rainbow Bridge memorial portraits + first-person letters (`$14.99` Keepsake Trio / `$19.99` Complete Memory Pack).
- **Track B — AuraDeck (`/auradeck`)**: Custom Art Nouveau / watercolor oracle cards + psychological reflection (`$4.99` Single Deep Reading / `$9.99/mo` Sanctuary Membership).

---

## Quick Start (Zero-Cost Demo / Reels Recording Mode)

By default, the app runs in `APP_MODE=mock` using curated sample artworks, server-side `sharp` watermarking, and a realistic Apple Pay / Lemon Squeezy sandbox simulator—so you can test the entire funnel and record 3-second TikTok/IG Reels Before/After videos with zero API spend.

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000):
- `/` — Dual-track hub (set `NEXT_PUBLIC_DEFAULT_BRAND=pawbridge` or `auradeck` to land directly on one brand for A/B horse-race testing).
- `/pawbridge` & `/pawbridge/create` — Pet memorial landing + 3-step creation wizard.
- `/auradeck` & `/auradeck/create` — Custom oracle card landing + 3-step creation wizard.
- `/order/[id]` — Watermark-free HD delivery vault + 1-tap `1080×1920` Instagram Story Poster generator.
- `/admin/funnel` — Internal Day 7 Dual-Track Horse Race Scorecard (funnel conversion rates, UTM source attribution & RPM calculator).

---

## Switching to Production (`APP_MODE=live`)

1. **Database & 7-Day Auto-Cleanup (Supabase)**:
   - Run [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) and [`supabase/migrations/002_funnel_analytics.sql`](./supabase/migrations/002_funnel_analytics.sql) in the Supabase SQL Editor.
   - Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
   - Schedule a daily cron calling `POST /api/cron/cleanup` with header `Authorization: Bearer $CRON_SECRET` (or enable `pg_cron` in Supabase) to purge orders and Storage assets older than 7 days.

2. **AI Routing (Fal.ai + Anthropic Claude / OpenAI GPT-4o)**:
   - Set `FAL_KEY` for identity-preserving Flux generation (`fal-ai/flux-pro/kontext` for pet likeness consistency, `fal-ai/flux/dev` for custom Art Nouveau oracle cards).
   - Set `ANTHROPIC_API_KEY` (primary, Claude 3.7 Sonnet) and/or `OPENAI_API_KEY` (fallback, GPT-4o).

3. **Payments & Global Tax (Lemon Squeezy)**:
   - Create 4 product variants matching the IDs in `.env.example`.
   - Point your Lemon Squeezy Webhook (`order_created`, `subscription_created`) to `https://your-domain.com/api/webhooks/lemonsqueezy` and set `LEMONSQUEEZY_WEBHOOK_SECRET`.

4. **Backup Delivery Email (Resend)**:
   - Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL`.

5. Set `APP_MODE=live` and `NEXT_PUBLIC_APP_MODE=live`, then deploy to Vercel.

---

## Verification Commands

```bash
npm run typecheck
npm run test
npm run build
```

---

## Compliance Notice

All user-facing routes include the mandatory footer disclaimer:
> *For entertainment, mindfulness, and self-reflection purposes only. Not a substitute for professional medical or psychological counseling.*
