-- =============================================================================
-- Project Echo & Oracle (PawBridge & AuraDeck)
-- Lightweight Dual-Track Funnel Analytics (Day 7 Horse Race Scorecard)
-- =============================================================================

create table if not exists public.funnel_events (
  id uuid primary key default gen_random_uuid(),
  brand text not null check (brand in ('pawbridge', 'auradeck')),
  event text not null check (
    event in (
      'landing_view',
      'wizard_start',
      'wizard_step2',
      'preview_generated',
      'checkout_started',
      'order_paid',
      'poster_exported'
    )
  ),
  session_id text,
  source text not null default 'direct',
  campaign text,
  order_id uuid,
  tier_id text,
  amount_cents integer,
  created_at timestamptz not null default now()
);

create index if not exists idx_funnel_events_brand_created
  on public.funnel_events (brand, created_at desc);

create index if not exists idx_funnel_events_event
  on public.funnel_events (brand, event);

alter table public.funnel_events enable row level security;

drop policy if exists "deny_anon_all_funnel_events" on public.funnel_events;
create policy "deny_anon_all_funnel_events"
  on public.funnel_events
  for all
  to anon, authenticated
  using (false)
  with check (false);
