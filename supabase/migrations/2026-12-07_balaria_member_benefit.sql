-- DESTINO: SPA NATUAROMA / sjiyzmnoxfseforxufhf. NO APLICAR sin verificar identidad, org y entorno.
create table if not exists public.app_settings (
  key text primary key,
  enabled boolean not null default false,
  percent numeric(5,2) not null default 0 check (percent >= 0 and percent <= 100),
  updated_at timestamptz not null default now()
);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
insert into public.app_settings (key, enabled, percent)
values ('registered_customer_benefit', false, 10)
on conflict (key) do nothing;
