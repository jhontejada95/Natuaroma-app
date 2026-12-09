-- PROPUESTA SIN APLICAR. Verificar cuenta, organización, project ref y entorno antes de ejecutar.
-- Destino esperado: SPA NATUAROMA / sjiyzmnoxfseforxufhf.
-- g26 Parte A: catálogo único con dos interruptores de visibilidad (Natuaroma y Balaria).

alter table public.products
  add column if not exists visible_natuaroma boolean not null default true,
  add column if not exists visible_balaria boolean not null default true;
