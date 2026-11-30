-- BolKhata Supabase PostgreSQL Schema & Row-Level Security (RLS)
-- Run this script in your Supabase SQL Editor.

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Custom enum for transaction type
do $$
begin
  if not exists (select 1 from pg_type where typname = 'transaction_type') then
    create type public.transaction_type as enum ('CREDIT', 'PAYMENT');
  end if;
end $$;

-- 1. SHOPS TABLE
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  shop_name text not null,
  owner_name text,
  city text,
  preferred_language text not null default 'Hinglish' check (preferred_language in ('Hinglish', 'Tenglish', 'English')),
  created_at timestamptz not null default now()
);

create index if not exists idx_shops_owner_id on public.shops (owner_id);

-- 2. CUSTOMERS TABLE
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  name text not null,
  phone text not null default '',
  total_due numeric(12, 2) not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists idx_customers_shop_id on public.customers (shop_id);

-- 3. TRANSACTIONS TABLE
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  type public.transaction_type not null,
  amount numeric(12, 2) not null check (amount > 0),
  raw_voice_transcript text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_shop_id on public.transactions (shop_id);
create index if not exists idx_transactions_customer_id on public.transactions (customer_id);
create index if not exists idx_transactions_created_at on public.transactions (created_at desc);

-- 4. INVENTORY TABLE
create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  item_name text not null,
  aliases text[] not null default '{}',
  quantity numeric(12, 2) not null default 0,
  unit text not null default 'kg',
  low_stock_threshold numeric(12, 2) not null default 10
);

create index if not exists idx_inventory_shop_id on public.inventory (shop_id);

-- ==========================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ==========================================

alter table public.shops enable row level security;
alter table public.customers enable row level security;
alter table public.transactions enable row level security;
alter table public.inventory enable row level security;

-- Helper function: checks if the authenticated user owns the target shop
create or replace function public.is_shop_owner(target_shop_id uuid)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1
    from public.shops s
    where s.id = target_shop_id
      and s.owner_id = auth.uid()
  );
$$;

-- SHOPS policies
drop policy if exists "Shopkeepers can view own shops" on public.shops;
create policy "Shopkeepers can view own shops"
  on public.shops for select
  using (owner_id = auth.uid());

drop policy if exists "Shopkeepers can create own shop" on public.shops;
create policy "Shopkeepers can create own shop"
  on public.shops for insert
  with check (owner_id = auth.uid());

drop policy if exists "Shopkeepers can update own shop" on public.shops;
create policy "Shopkeepers can update own shop"
  on public.shops for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "Shopkeepers can delete own shop" on public.shops;
create policy "Shopkeepers can delete own shop"
  on public.shops for delete
  using (owner_id = auth.uid());

-- CUSTOMERS policies
drop policy if exists "Shopkeepers can view own customers" on public.customers;
create policy "Shopkeepers can view own customers"
  on public.customers for select
  using (public.is_shop_owner(shop_id));

drop policy if exists "Shopkeepers can insert own customers" on public.customers;
create policy "Shopkeepers can insert own customers"
  on public.customers for insert
  with check (public.is_shop_owner(shop_id));

drop policy if exists "Shopkeepers can update own customers" on public.customers;
create policy "Shopkeepers can update own customers"
  on public.customers for update
  using (public.is_shop_owner(shop_id))
  with check (public.is_shop_owner(shop_id));

drop policy if exists "Shopkeepers can delete own customers" on public.customers;
create policy "Shopkeepers can delete own customers"
  on public.customers for delete
  using (public.is_shop_owner(shop_id));

-- TRANSACTIONS policies
drop policy if exists "Shopkeepers can view own transactions" on public.transactions;
create policy "Shopkeepers can view own transactions"
  on public.transactions for select
  using (public.is_shop_owner(shop_id));

drop policy if exists "Shopkeepers can insert own transactions" on public.transactions;
create policy "Shopkeepers can insert own transactions"
  on public.transactions for insert
  with check (public.is_shop_owner(shop_id));

drop policy if exists "Shopkeepers can update own transactions" on public.transactions;
create policy "Shopkeepers can update own transactions"
  on public.transactions for update
  using (public.is_shop_owner(shop_id))
  with check (public.is_shop_owner(shop_id));

drop policy if exists "Shopkeepers can delete own transactions" on public.transactions;
create policy "Shopkeepers can delete own transactions"
  on public.transactions for delete
  using (public.is_shop_owner(shop_id));

-- INVENTORY policies
drop policy if exists "Shopkeepers can view own inventory" on public.inventory;
create policy "Shopkeepers can view own inventory"
  on public.inventory for select
  using (public.is_shop_owner(shop_id));

drop policy if exists "Shopkeepers can insert own inventory" on public.inventory;
create policy "Shopkeepers can insert own inventory"
  on public.inventory for insert
  with check (public.is_shop_owner(shop_id));

drop policy if exists "Shopkeepers can update own inventory" on public.inventory;
create policy "Shopkeepers can update own inventory"
  on public.inventory for update
  using (public.is_shop_owner(shop_id))
  with check (public.is_shop_owner(shop_id));

drop policy if exists "Shopkeepers can delete own inventory" on public.inventory;
create policy "Shopkeepers can delete own inventory"
  on public.inventory for delete
  using (public.is_shop_owner(shop_id));

-- ==========================================
-- REALTIME SUBSCRIPTIONS (Idempotent)
-- ==========================================
do $$
begin
  alter publication supabase_realtime add table public.customers;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.transactions;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.inventory;
exception when duplicate_object then null;
end $$;
