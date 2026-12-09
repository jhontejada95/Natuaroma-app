-- PROPUESTA SIN APLICAR. Verificar cuenta, organización, project ref y entorno antes de ejecutar.
-- Destino esperado: SPA NATUAROMA / sjiyzmnoxfseforxufhf.
-- g27 (N3): columna novedades.productos_enlazados (slugs de public.products) + carga inicial desde novedades.json.

-- ============================================================
-- (a) Nueva columna en public.novedades
-- ============================================================
alter table public.novedades
  add column if not exists productos_enlazados text[];

-- ============================================================
-- (b) Reafirmar GRANTs y RLS explícitos en public.novedades
-- ============================================================
alter table public.novedades enable row level security;

grant select on table public.novedades to anon, authenticated;
grant insert, update, delete on table public.novedades to authenticated;

drop policy if exists novedades_public_read on public.novedades;
create policy novedades_public_read
  on public.novedades
  for select
  to anon, authenticated
  using (published_at is not null and published_at <= now());

drop policy if exists novedades_admin_select on public.novedades;
create policy novedades_admin_select
  on public.novedades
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

drop policy if exists novedades_admin_insert on public.novedades;
create policy novedades_admin_insert
  on public.novedades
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

drop policy if exists novedades_admin_update on public.novedades;
create policy novedades_admin_update
  on public.novedades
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

drop policy if exists novedades_admin_delete on public.novedades;
create policy novedades_admin_delete
  on public.novedades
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

-- ============================================================
-- (c) Backfill idempotente para las 6 novedades sembradas desde
--     src/lib/balariaContent/novedades.json
--
-- Mapeo explícito de slugs JSON -> posibles alias en public.products
-- (solo se guardan slugs que existan realmente en public.products):
--   aceite-oregano            -> ['aceite-oregano', 'aceite-oliva-oregano', 'aceite-de-oliva-con-oregano']
--   aromatica-limoncillo      -> ['aromatica-limoncillo', 'aromatica-organica-limoncillo', 'aromatica-de-limoncillo']
--   ambientador-siete-yerbas  -> ['ambientador-siete-yerbas', 'siete-yerbas']
--   aceite-esencial-eucalipto -> ['aceite-esencial-eucalipto', 'aceite-eucalipto']
--   brillador-multiusos       -> ['brillador-multiusos', 'brillador']
--   aceite-esencial-lavanda   -> ['aceite-esencial-lavanda', 'aceite-lavanda']
--   aceite-esencial-naranja   -> ['aceite-esencial-naranja', 'aceite-naranja']
--   aceite-esencial-romero    -> ['aceite-esencial-romero', 'aceite-romero']
-- ============================================================
with seed_links(novedad_slug, ord, candidate_slugs) as (
  values
    ('pasta-tibia-aceite-oliva-oregano', 1, array['aceite-oregano', 'aceite-oliva-oregano', 'aceite-de-oliva-con-oregano']),

    ('tarde-fresca-aromatica-limoncillo', 1, array['aromatica-limoncillo', 'aromatica-organica-limoncillo', 'aromatica-de-limoncillo']),

    ('ambientar-cada-rincon-siete-yerbas', 1, array['ambientador-siete-yerbas', 'siete-yerbas']),
    ('ambientar-cada-rincon-siete-yerbas', 2, array['aceite-esencial-eucalipto', 'aceite-eucalipto']),

    ('cuidado-diario-del-hogar-brillador-multiusos', 1, array['brillador-multiusos', 'brillador']),
    ('cuidado-diario-del-hogar-brillador-multiusos', 2, array['ambientador-siete-yerbas', 'siete-yerbas']),

    ('guia-de-aromas-para-preparar-tu-noche', 1, array['aceite-esencial-lavanda', 'aceite-lavanda']),
    ('guia-de-aromas-para-preparar-tu-noche', 2, array['ambientador-siete-yerbas', 'siete-yerbas']),
    ('guia-de-aromas-para-preparar-tu-noche', 3, array['aceite-esencial-naranja', 'aceite-naranja']),

    ('treinta-anos-herbolaria-salento-natuaroma', 1, array['aceite-esencial-eucalipto', 'aceite-eucalipto']),
    ('treinta-anos-herbolaria-salento-natuaroma', 2, array['aceite-esencial-lavanda', 'aceite-lavanda']),
    ('treinta-anos-herbolaria-salento-natuaroma', 3, array['aceite-esencial-romero', 'aceite-romero']),
    ('treinta-anos-herbolaria-salento-natuaroma', 4, array['ambientador-siete-yerbas', 'siete-yerbas'])
),
resolved_each as (
  select
    sl.novedad_slug,
    sl.ord,
    (
      select p.slug
      from public.products p
      where p.slug = any(sl.candidate_slugs)
      order by array_position(sl.candidate_slugs, p.slug)
      limit 1
    ) as matched_slug
  from seed_links sl
),
aggregated as (
  select
    novedad_slug,
    array_agg(matched_slug order by ord) as slugs
  from resolved_each
  where matched_slug is not null
  group by novedad_slug
)
update public.novedades n
set productos_enlazados = a.slugs
from aggregated a
where n.slug = a.novedad_slug
  and coalesce(array_length(n.productos_enlazados, 1), 0) = 0;
