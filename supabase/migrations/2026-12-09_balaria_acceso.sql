-- PROPUESTA SIN APLICAR. Verificar cuenta, organización, project ref y entorno antes de ejecutar.
-- Destino esperado: SPA NATUAROMA / sjiyzmnoxfseforxufhf.
-- Balaria g24: puerta de acceso (solo compradores en Natuaroma, QR en punto de venta o aprobación manual).

create table if not exists public.balaria_acceso (
  user_id uuid primary key references auth.users(id) on delete cascade,
  estado text not null check (estado in ('activo', 'en_revision', 'rechazado')),
  origen text not null check (origen in ('pedido', 'qr', 'manual')),
  creado_en timestamptz not null default now(),
  revisado_en timestamptz
);

create index if not exists balaria_acceso_estado_idx
  on public.balaria_acceso (estado, creado_en desc);

alter table public.balaria_acceso enable row level security;

revoke all on public.balaria_acceso from public, anon, authenticated;
grant select on public.balaria_acceso to authenticated;

drop policy if exists balaria_acceso_select_own on public.balaria_acceso;
create policy balaria_acceso_select_own
  on public.balaria_acceso
  for select
  to authenticated
  using (user_id = auth.uid());

-- Resuelve el estado de acceso del usuario autenticado según pedido pagado, llegada por QR o revisión manual.
create or replace function public.balaria_resolver_acceso(src text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_meta_src text;
  v_existing record;
  v_is_admin boolean := false;
  v_has_order boolean := false;
  v_is_qr boolean := false;
  v_new_estado text;
  v_new_origen text;
begin
  if v_uid is null then
    raise exception 'No autenticado';
  end if;

  select
    lower(trim(coalesce(u.email, ''))),
    lower(trim(coalesce(u.raw_user_meta_data ->> 'balaria_acceso_src', '')))
  into v_email, v_meta_src
  from auth.users u
  where u.id = v_uid;

  select exists (
    select 1
    from public.profiles p
    where p.id = v_uid
      and p.role = 'admin'
  )
  into v_is_admin;

  if v_email <> '' then
    select exists (
      select 1
      from public.orders o
      where lower(trim(coalesce(o.customer_email, ''))) = v_email
        and o.payment_status = 'paid'
        and coalesce(o.order_status, '') <> 'cancelled'
    )
    into v_has_order;
  end if;

  v_is_qr := lower(trim(coalesce(src, ''))) = 'qr' or v_meta_src = 'qr';

  select ba.estado, ba.origen
  into v_existing
  from public.balaria_acceso ba
  where ba.user_id = v_uid;

  if found then
    if v_existing.estado = 'activo' then
      return 'activo';
    end if;

    if v_is_admin then
      update public.balaria_acceso
      set estado = 'activo',
          origen = 'manual',
          revisado_en = now()
      where user_id = v_uid;
      return 'activo';
    end if;

    if v_has_order then
      update public.balaria_acceso
      set estado = 'activo',
          origen = 'pedido',
          revisado_en = now()
      where user_id = v_uid;
      return 'activo';
    end if;

    if v_existing.estado = 'en_revision' and v_is_qr then
      update public.balaria_acceso
      set estado = 'activo',
          origen = 'qr',
          revisado_en = now()
      where user_id = v_uid;
      return 'activo';
    end if;

    return v_existing.estado;
  end if;

  if v_is_admin then
    v_new_estado := 'activo';
    v_new_origen := 'manual';
  elsif v_has_order then
    v_new_estado := 'activo';
    v_new_origen := 'pedido';
  elsif v_is_qr then
    v_new_estado := 'activo';
    v_new_origen := 'qr';
  else
    v_new_estado := 'en_revision';
    v_new_origen := 'manual';
  end if;

  insert into public.balaria_acceso (user_id, estado, origen, creado_en, revisado_en)
  values (
    v_uid,
    v_new_estado,
    v_new_origen,
    now(),
    case when v_new_estado = 'activo' then now() else null end
  )
  on conflict (user_id) do update
  set estado = case
      when public.balaria_acceso.estado = 'activo' then 'activo'
      when excluded.estado = 'activo' and (public.balaria_acceso.estado = 'en_revision' or excluded.origen = 'pedido') then 'activo'
      else public.balaria_acceso.estado
    end,
    origen = case
      when public.balaria_acceso.estado = 'activo' then public.balaria_acceso.origen
      when excluded.estado = 'activo' and (public.balaria_acceso.estado = 'en_revision' or excluded.origen = 'pedido') then excluded.origen
      else public.balaria_acceso.origen
    end,
    revisado_en = case
      when public.balaria_acceso.estado = 'activo' then public.balaria_acceso.revisado_en
      when excluded.estado = 'activo' and (public.balaria_acceso.estado = 'en_revision' or excluded.origen = 'pedido') then now()
      else public.balaria_acceso.revisado_en
    end
  returning estado into v_new_estado;

  return v_new_estado;
end;
$$;

revoke all on function public.balaria_resolver_acceso(text) from public, anon;
grant execute on function public.balaria_resolver_acceso(text) to authenticated;

-- Función admin para listar solicitudes (mismo mecanismo de rol admin que /admin/benefit: public.profiles.role = 'admin').
create or replace function public.balaria_listar_acceso(p_estado text default 'en_revision')
returns table (
  user_id uuid,
  email text,
  full_name text,
  estado text,
  origen text,
  creado_en timestamptz,
  revisado_en timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  ) then
    raise exception 'No autorizado';
  end if;

  if p_estado is not null and p_estado not in ('activo', 'en_revision', 'rechazado') then
    raise exception 'Estado inválido';
  end if;

  return query
  select
    ba.user_id,
    coalesce(u.email, '')::text as email,
    coalesce(
      nullif(trim(coalesce(pr.full_name, '')), ''),
      nullif(trim(coalesce(u.raw_user_meta_data ->> 'full_name', '')), ''),
      nullif(trim(concat_ws(' ', u.raw_user_meta_data ->> 'first_name', u.raw_user_meta_data ->> 'last_name')), ''),
      ''
    )::text as full_name,
    ba.estado,
    ba.origen,
    ba.creado_en,
    ba.revisado_en
  from public.balaria_acceso ba
  left join auth.users u on u.id = ba.user_id
  left join public.profiles pr on pr.id = ba.user_id
  where p_estado is null or ba.estado = p_estado
  order by ba.creado_en desc;
end;
$$;

revoke all on function public.balaria_listar_acceso(text) from public, anon;
grant execute on function public.balaria_listar_acceso(text) to authenticated;

-- Función admin para aprobar o rechazar solicitudes de acceso a Balaria.
create or replace function public.balaria_decidir_acceso(p_user_id uuid, p_estado text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  ) then
    raise exception 'No autorizado';
  end if;

  if p_estado not in ('activo', 'rechazado') then
    raise exception 'Estado inválido. Debe ser activo o rechazado.';
  end if;

  update public.balaria_acceso
  set estado = p_estado,
      revisado_en = now()
  where user_id = p_user_id;

  if not found then
    raise exception 'Solicitud no encontrada';
  end if;

  return p_estado;
end;
$$;

revoke all on function public.balaria_decidir_acceso(uuid, text) from public, anon;
grant execute on function public.balaria_decidir_acceso(uuid, text) to authenticated;

-- Cuentas existentes: quedan activas con origen 'manual' para no dejarlas fuera.
insert into public.balaria_acceso (user_id, estado, origen, creado_en, revisado_en)
select u.id, 'activo', 'manual', coalesce(u.created_at, now()), now()
from auth.users u
on conflict (user_id) do nothing;
