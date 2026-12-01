-- Add 'creem' as an allowed payment_provider on existing Supabase databases
alter table public.orders
  drop constraint if exists orders_payment_provider_check;

alter table public.orders
  add constraint orders_payment_provider_check
  check (payment_provider in ('creem', 'lemonsqueezy', 'mock'));
