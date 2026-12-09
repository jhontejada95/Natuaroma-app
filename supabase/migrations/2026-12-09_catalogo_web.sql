-- Propuesta sin aplicar. Verificar cuenta, organización, project ref y entorno.
-- Destino documentado: SPA NATUAROMA / sjiyzmnoxfseforxufhf.
alter table public.products
  add column if not exists visible_catalogo boolean not null default false,
  add column if not exists catalogo_destacado boolean not null default false,
  add column if not exists catalogo_orden integer not null default 0,
  add column if not exists uso_detallado text;

update public.products set catalogo_destacado = false
where catalogo_destacado and not visible_catalogo;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'products_catalogo_destacado_visible_chk' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_catalogo_destacado_visible_chk
      check (not catalogo_destacado or visible_catalogo);
  end if;
end $$;

create table if not exists public.product_rituals (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  titulo text not null,
  texto text not null,
  imagen_url text,
  orden integer not null default 0,
  created_at timestamptz not null default now(),
  constraint product_rituals_titulo_not_blank check (length(btrim(titulo)) > 0),
  constraint product_rituals_texto_not_blank check (length(btrim(texto)) > 0)
);
create index if not exists product_rituals_product_orden_idx on public.product_rituals(product_id, orden, created_at);
alter table public.product_rituals enable row level security;

revoke all on table public.product_rituals from anon, authenticated;
grant select on table public.product_rituals to anon, authenticated;
grant select, insert, update, delete on table public.product_rituals to service_role;
grant insert, update, delete on table public.product_rituals to authenticated;
grant select, insert, update, delete on table public.products to service_role;

drop policy if exists product_rituals_public_select on public.product_rituals;
create policy product_rituals_public_select on public.product_rituals
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'active' and p.visible_catalogo));

drop policy if exists product_rituals_admin_select on public.product_rituals;
create policy product_rituals_admin_select on public.product_rituals
  for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
drop policy if exists product_rituals_admin_insert on public.product_rituals;
create policy product_rituals_admin_insert on public.product_rituals
  for insert to authenticated
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
drop policy if exists product_rituals_admin_update on public.product_rituals;
create policy product_rituals_admin_update on public.product_rituals
  for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
drop policy if exists product_rituals_admin_delete on public.product_rituals;
create policy product_rituals_admin_delete on public.product_rituals
  for delete to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
