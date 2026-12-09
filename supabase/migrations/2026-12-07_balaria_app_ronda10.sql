-- Balaria ronda 10. DESTINO ESPERADO: SPA NATUAROMA / sjiyzmnoxfseforxufhf.
-- No aplicar hasta verificar cuenta humana, organización, proyecto y entorno en Supabase.
create table if not exists public.user_products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_slug text not null,
  acquired_at date not null default current_date,
  opened_at date,
  source text not null check (source in ('online','qr','manual')),
  created_at timestamptz not null default now(),
  unique(user_id,product_slug,source,acquired_at)
);
create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mood text not null check (mood in ('sereno','energia','cargado','cansado')),
  note text,
  created_at timestamptz not null default now()
);
create table if not exists public.habitos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_key text not null,
  completed_on date not null default current_date,
  created_at timestamptz not null default now(),
  unique(user_id,habit_key,completed_on)
);
create table if not exists public.wishlist (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id,product_id)
);
create table if not exists public.novedades (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text,
  body text,
  image_url text,
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.nubaria_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  idea text not null check (length(idea) between 10 and 2000),
  consent_at timestamptz not null,
  created_at timestamptz not null default now()
);
create table if not exists public.nubaria_aliados (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  proposal text not null check (length(proposal) between 10 and 2000),
  consent_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table public.user_products enable row level security;
alter table public.checkins enable row level security;
alter table public.habitos enable row level security;
alter table public.wishlist enable row level security;
alter table public.novedades enable row level security;
alter table public.nubaria_ideas enable row level security;
alter table public.nubaria_aliados enable row level security;
create policy user_products_own on public.user_products for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy checkins_own on public.checkins for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy habitos_own on public.habitos for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy wishlist_own on public.wishlist for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy novedades_public_read on public.novedades for select to anon,authenticated using (published_at is not null and published_at <= now());
create policy nubaria_ideas_insert on public.nubaria_ideas for insert to authenticated with check (user_id=auth.uid());
create policy nubaria_aliados_insert on public.nubaria_aliados for insert to authenticated with check (user_id=auth.uid());
create index if not exists user_products_user_idx on public.user_products(user_id);
create index if not exists checkins_user_date_idx on public.checkins(user_id,created_at desc);
create index if not exists habitos_user_date_idx on public.habitos(user_id,completed_on desc);
