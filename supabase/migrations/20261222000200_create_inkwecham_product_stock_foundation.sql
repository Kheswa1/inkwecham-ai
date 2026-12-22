-- InkweCham product and physical-stock foundation.
-- Additive only: creates new namespaced tables and inserts NO sample products or stock.
-- Apply only after reviewing the target Supabase project's existing schema and backups.

create table if not exists public.inkwecham_products (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  sku text,
  name text not null check (char_length(trim(name)) between 1 and 160),
  description text,
  category text,
  status text not null default 'draft' check (status in ('draft','active','archived')),
  currency char(3) not null default 'ZAR',
  selling_price numeric(12,2) check (selling_price is null or selling_price >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, sku)
);

create index if not exists inkwecham_products_owner_status_idx
  on public.inkwecham_products(owner_id, status);

create table if not exists public.inkwecham_product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.inkwecham_products(id) on delete restrict,
  sku text,
  size text,
  colour text,
  verified_cost numeric(12,2) check (verified_cost is null or verified_cost >= 0),
  created_at timestamptz not null default now(),
  unique (product_id, sku)
);

create table if not exists public.inkwecham_product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.inkwecham_products(id) on delete restrict,
  storage_path text not null,
  alt_text text,
  is_primary boolean not null default false,
  uploaded_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (storage_path)
);

-- Stock is derived from append-only movements. No fake opening quantities are seeded.
create table if not exists public.inkwecham_inventory_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.inkwecham_product_variants(id) on delete restrict,
  movement_type text not null check (
    movement_type in ('opening_balance','received','reserved','reservation_released','sold','adjustment')
  ),
  quantity_delta integer not null check (
    quantity_delta <> 0 and
    (movement_type not in ('opening_balance','received','reservation_released') or quantity_delta > 0) and
    (movement_type not in ('reserved','sold') or quantity_delta < 0)
  ),
  evidence_reference text,
  note text,
  actor_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists inkwecham_inventory_variant_created_idx
  on public.inkwecham_inventory_movements(variant_id, created_at);

-- AI analysis is a suggestion only until a human approves it.
create table if not exists public.inkwecham_product_ai_suggestions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.inkwecham_products(id) on delete cascade,
  source_image_id uuid references public.inkwecham_product_images(id) on delete set null,
  suggestion jsonb not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_by uuid not null references auth.users(id) on delete restrict,
  reviewed_by uuid references auth.users(id) on delete restrict,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check ((status = 'pending' and reviewed_by is null and reviewed_at is null)
      or (status <> 'pending' and reviewed_by is not null and reviewed_at is not null))
);

-- Ownership is inherited through product_id for child tables.
alter table public.inkwecham_products enable row level security;
alter table public.inkwecham_product_variants enable row level security;
alter table public.inkwecham_product_images enable row level security;
alter table public.inkwecham_inventory_movements enable row level security;
alter table public.inkwecham_product_ai_suggestions enable row level security;

drop policy if exists "Owners manage their InkweCham products" on public.inkwecham_products;
create policy "Owners manage their InkweCham products"
  on public.inkwecham_products for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "Owners manage their InkweCham variants" on public.inkwecham_product_variants;
create policy "Owners manage their InkweCham variants"
  on public.inkwecham_product_variants for all to authenticated
  using (exists (select 1 from public.inkwecham_products p where p.id = product_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from public.inkwecham_products p where p.id = product_id and p.owner_id = auth.uid()));

drop policy if exists "Owners manage their InkweCham product images" on public.inkwecham_product_images;
create policy "Owners manage their InkweCham product images"
  on public.inkwecham_product_images for all to authenticated
  using (exists (select 1 from public.inkwecham_products p where p.id = product_id and p.owner_id = auth.uid()))
  with check (uploaded_by = auth.uid() and exists (select 1 from public.inkwecham_products p where p.id = product_id and p.owner_id = auth.uid()));

drop policy if exists "Owners read their InkweCham stock movements" on public.inkwecham_inventory_movements;
create policy "Owners read their InkweCham stock movements"
  on public.inkwecham_inventory_movements for select to authenticated
  using (exists (
    select 1 from public.inkwecham_product_variants v
    join public.inkwecham_products p on p.id = v.product_id
    where v.id = variant_id and p.owner_id = auth.uid()
  ));

drop policy if exists "Owners append their InkweCham stock movements" on public.inkwecham_inventory_movements;
create policy "Owners append their InkweCham stock movements"
  on public.inkwecham_inventory_movements for insert to authenticated
  with check (actor_id = auth.uid() and exists (
    select 1 from public.inkwecham_product_variants v
    join public.inkwecham_products p on p.id = v.product_id
    where v.id = variant_id and p.owner_id = auth.uid()
  ));

drop policy if exists "Owners manage their InkweCham AI suggestions" on public.inkwecham_product_ai_suggestions;
create policy "Owners manage their InkweCham AI suggestions"
  on public.inkwecham_product_ai_suggestions for all to authenticated
  using (exists (select 1 from public.inkwecham_products p where p.id = product_id and p.owner_id = auth.uid()))
  with check (created_by = auth.uid() and exists (select 1 from public.inkwecham_products p where p.id = product_id and p.owner_id = auth.uid()));

-- Stock history is intentionally immutable to authenticated clients.
revoke update, delete on public.inkwecham_inventory_movements from anon, authenticated;
grant select, insert on public.inkwecham_inventory_movements to authenticated;

-- Enforce append-only stock history even if a future server path is misconfigured.
create or replace function public.inkwecham_reject_inventory_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'InkweCham inventory movements are append-only';
end;
$$;

drop trigger if exists inkwecham_inventory_movements_no_update on public.inkwecham_inventory_movements;
create trigger inkwecham_inventory_movements_no_update
  before update or delete on public.inkwecham_inventory_movements
  for each row execute function public.inkwecham_reject_inventory_mutation();
