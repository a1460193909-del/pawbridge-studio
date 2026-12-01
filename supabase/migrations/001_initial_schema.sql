-- =============================================================================
-- Project Echo & Oracle (PawBridge & AuraDeck)
-- Supabase Initial Schema + Storage Buckets + 7-Day Privacy Auto-Cleanup
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Orders Table
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  brand text not null check (brand in ('pawbridge', 'auradeck')),
  status text not null default 'preview' check (
    status in ('preview', 'pending_payment', 'paid', 'generating', 'completed', 'failed')
  ),
  tier_id text,
  amount_cents integer,
  currency text not null default 'USD',
  customer_email text,
  input_payload jsonb not null,
  preview_image_url text not null,
  preview_excerpt text not null,
  card_title text,
  full_text text not null,
  hd_assets jsonb not null default '[]'::jsonb,
  payment_provider text check (payment_provider in ('creem', 'lemonsqueezy', 'mock')),
  external_order_id text unique,
  email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days')
);

create index if not exists idx_orders_brand_status on public.orders (brand, status);
create index if not exists idx_orders_expires_at on public.orders (expires_at);
create index if not exists idx_orders_external_order_id on public.orders (external_order_id);

-- 2. Strict Row Level Security (Service Role accesses via server Route Handlers)
alter table public.orders enable row level security;

-- Deny anonymous direct table reads/writes so full_text & hd_assets cannot bypass paywall
drop policy if exists "deny_anon_all" on public.orders;
create policy "deny_anon_all"
  on public.orders
  for all
  to anon, authenticated
  using (false)
  with check (false);

-- 3. Storage Buckets (User Uploads + Generated Outputs)
insert into storage.buckets (id, name, public)
values
  ('user-uploads', 'user-uploads', false),
  ('generated-assets', 'generated-assets', true)
on conflict (id) do nothing;

-- 4. Privacy Auto-Cleanup Function (7-day TTL)
create or replace function public.cleanup_expired_orders()
returns integer
language plpgsql
security definer
as $$
declare
  deleted_count integer;
begin
  -- Remove expired storage objects associated with expired order IDs
  delete from storage.objects
  where bucket_id in ('user-uploads', 'generated-assets')
    and exists (
      select 1
      from public.orders o
      where o.expires_at < now()
        and storage.objects.name like (o.id::text || '/%')
    );

  -- Remove expired order rows
  delete from public.orders
  where expires_at < now();

  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

-- Optional: Schedule daily cleanup at 03:00 UTC if pg_cron is enabled on your Supabase plan
-- select cron.schedule(
--   'cleanup-expired-orders-daily',
--   '0 3 * * *',
--   $$select public.cleanup_expired_orders();$$
-- );
