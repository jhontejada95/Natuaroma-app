-- PROPUESTA SIN APLICAR. Verificar cuenta, organización, project ref y entorno antes de ejecutar.
-- Destino esperado: SPA NATUAROMA / sjiyzmnoxfseforxufhf.
-- g27 (P1, P3, P4): bucket público 'productos', columnas editables de ficha de producto y RLS/GRANTs en categories y products.

-- ============================================================
-- (a) Bucket público de Storage para imágenes de productos (P1)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('productos', 'productos', true)
on conflict (id) do nothing;

drop policy if exists productos_public_read on storage.objects;
create policy productos_public_read
  on storage.objects
  for select
  to public
  using (bucket_id = 'productos');

drop policy if exists productos_admin_insert on storage.objects;
create policy productos_admin_insert
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'productos'
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

drop policy if exists productos_admin_update on storage.objects;
create policy productos_admin_update
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'productos'
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  )
  with check (
    bucket_id = 'productos'
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

drop policy if exists productos_admin_delete on storage.objects;
create policy productos_admin_delete
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'productos'
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

-- ============================================================
-- (b) Columnas opcionales para página de producto editable (P3)
-- Nota: add column if not exists es idempotente si long_description o benefits ya existen.
-- ============================================================
alter table public.products
  add column if not exists long_description text,
  add column if not exists ingredients text,
  add column if not exists usage text,
  add column if not exists warnings text,
  add column if not exists benefits jsonb,
  add column if not exists presentation text;

-- ============================================================
-- (c) GRANTs y RLS explícitos en public.products y public.categories (P3, P4)
-- ============================================================
alter table public.products enable row level security;
alter table public.categories enable row level security;

grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;

grant select on table public.categories to anon, authenticated;
grant insert, update, delete on table public.categories to authenticated;

-- Productos: lectura pública solo activos; admins lectura/escritura completa
drop policy if exists products_public_read_active on public.products;
create policy products_public_read_active
  on public.products
  for select
  to anon, authenticated
  using (status = 'active');

drop policy if exists products_admin_select on public.products;
create policy products_admin_select
  on public.products
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

drop policy if exists products_admin_insert on public.products;
create policy products_admin_insert
  on public.products
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

drop policy if exists products_admin_update on public.products;
create policy products_admin_update
  on public.products
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

drop policy if exists products_admin_delete on public.products;
create policy products_admin_delete
  on public.products
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

-- Categorías: lectura pública; admins escritura completa
drop policy if exists categories_public_read on public.categories;
create policy categories_public_read
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists categories_admin_insert on public.categories;
create policy categories_admin_insert
  on public.categories
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

drop policy if exists categories_admin_update on public.categories;
create policy categories_admin_update
  on public.categories
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

drop policy if exists categories_admin_delete on public.categories;
create policy categories_admin_delete
  on public.categories
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );
