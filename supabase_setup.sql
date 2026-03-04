-- Supabase setup for Mixtiles-like MVP
-- 1) Create tables
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  address text not null,
  total_price numeric,
  created_at timestamptz not null default now()
);

create table if not exists public.order_images (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  original_path text not null,
  preview_path text not null,
  created_at timestamptz not null default now()
);

create index if not exists order_images_order_id_idx on public.order_images(order_id);

-- 2) Enable RLS
alter table public.orders enable row level security;
alter table public.order_images enable row level security;

-- 3) Policies
-- Public can create orders (anon)
drop policy if exists "public can create orders" on public.orders;
create policy "public can create orders"
on public.orders for insert
to anon, authenticated
with check (true);

drop policy if exists "public can create order_images" on public.order_images;
create policy "public can create order_images"
on public.order_images for insert
to anon, authenticated
with check (true);

-- Only authenticated users can view/delete (use Supabase Auth to create admin user)
drop policy if exists "auth can view orders" on public.orders;
create policy "auth can view orders"
on public.orders for select
to authenticated
using (true);

drop policy if exists "auth can delete orders" on public.orders;
create policy "auth can delete orders"
on public.orders for delete
to authenticated
using (true);

drop policy if exists "auth can view order_images" on public.order_images;
create policy "auth can view order_images"
on public.order_images for select
to authenticated
using (true);

drop policy if exists "auth can delete order_images" on public.order_images;
create policy "auth can delete order_images"
on public.order_images for delete
to authenticated
using (true);
