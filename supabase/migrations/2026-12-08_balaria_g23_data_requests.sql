-- PROPUESTA SIN APLICAR. Verificar cuenta, organización, project ref y entorno antes de ejecutar.
-- Destino esperado: SPA NATUAROMA / sjiyzmnoxfseforxufhf.
-- Balaria g23 (B17): registro de solicitudes de copia legible de datos personales (Ley 1581).

create table if not exists public.balaria_data_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  requested_email text not null check (length(requested_email) between 5 and 240),
  status text not null default 'pending' check (status in ('pending', 'sent')),
  created_at timestamptz not null default now()
);

alter table public.balaria_data_requests enable row level security;

create policy balaria_data_requests_own
  on public.balaria_data_requests
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create index if not exists balaria_data_requests_user_idx
  on public.balaria_data_requests(user_id, created_at desc);
