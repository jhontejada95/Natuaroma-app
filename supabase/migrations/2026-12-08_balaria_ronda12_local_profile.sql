-- PROPUESTA SIN APLICAR. Verificar cuenta, organización, project ref y entorno antes de ejecutar.
-- Destino esperado: SPA NATUAROMA / sjiyzmnoxfseforxufhf.
create table if not exists public.balaria_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (length(display_name) <= 60),
  preferences text[] not null default '{}',
  onboarded_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.balaria_daily_records (
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_on date not null,
  mood text check (mood in ('Sereno', 'Con energía', 'Cargado', 'Cansado')),
  rest text check (rest in ('Profundo', 'Irregular', 'Ligero')),
  journal text check (length(journal) <= 1000),
  habit_completed boolean not null default false,
  points_awarded integer not null default 0 check (points_awarded between 0 and 5),
  updated_at timestamptz not null default now(),
  primary key (user_id, recorded_on)
);

alter table public.balaria_profiles enable row level security;
alter table public.balaria_daily_records enable row level security;
create policy balaria_profiles_own on public.balaria_profiles for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy balaria_daily_records_own on public.balaria_daily_records for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
