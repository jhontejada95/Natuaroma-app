-- PROPUESTA SIN APLICAR. Destino documentado: SPA NATUAROMA / sjiyzmnoxfseforxufhf.
-- Verificar cuenta, organización, project ref y entorno antes de ejecutar.
create extension if not exists pgcrypto;

create table if not exists public.home_slides (
  id uuid primary key default gen_random_uuid(),
  imagen_url text not null, titulo text not null, subtitulo text not null,
  enlace text not null, cta text not null, alt text not null,
  orden integer not null default 0, activo boolean not null default true,
  object_position text, created_at timestamptz not null default now()
);
create table if not exists public.home_espacios (
  id uuid primary key default gen_random_uuid(),
  etiqueta text not null, titulo text not null, texto text not null,
  cta text not null, enlace text not null, imagen_url text not null, alt text not null default '',
  orden integer not null default 0, activo boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.home_slides enable row level security;
alter table public.home_espacios enable row level security;
grant select on public.home_slides, public.home_espacios to anon, authenticated;
grant insert, update, delete on public.home_slides, public.home_espacios to authenticated;
grant all on public.home_slides, public.home_espacios to service_role;

drop policy if exists home_slides_public_read on public.home_slides;
create policy home_slides_public_read on public.home_slides for select to anon, authenticated using (activo);
drop policy if exists home_espacios_public_read on public.home_espacios;
create policy home_espacios_public_read on public.home_espacios for select to anon, authenticated using (activo);

drop policy if exists home_slides_admin_read on public.home_slides;
create policy home_slides_admin_read on public.home_slides for select to authenticated using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists home_espacios_admin_read on public.home_espacios;
create policy home_espacios_admin_read on public.home_espacios for select to authenticated using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists home_slides_admin_insert on public.home_slides;
create policy home_slides_admin_insert on public.home_slides for insert to authenticated with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists home_slides_admin_update on public.home_slides;
create policy home_slides_admin_update on public.home_slides for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists home_slides_admin_delete on public.home_slides;
create policy home_slides_admin_delete on public.home_slides for delete to authenticated using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists home_espacios_admin_insert on public.home_espacios;
create policy home_espacios_admin_insert on public.home_espacios for insert to authenticated with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists home_espacios_admin_update on public.home_espacios;
create policy home_espacios_admin_update on public.home_espacios for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists home_espacios_admin_delete on public.home_espacios;
create policy home_espacios_admin_delete on public.home_espacios for delete to authenticated using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- La semilla conserva el orden y contenido editorial actual; cada fila se inserta una sola vez.

insert into public.home_slides (imagen_url,titulo,subtitulo,enlace,cta,alt,orden,activo,object_position)
select '/campaigns/giro/giro-01-eucalipto.webp', 'Abre la ventana a la montaña', 'Dos gotas de eucalipto en el vapor y el aire de casa vuelve a sentirse liviano.', '/productos/aceite-esencial-eucalipto', 'Ver Eucalipto', 'Rama fresca de eucalipto y aceite esencial Natuaroma para difusión y ducha aromática', 0, true, null
where not exists (select 1 from public.home_slides where imagen_url = '/campaigns/giro/giro-01-eucalipto.webp');
insert into public.home_slides (imagen_url,titulo,subtitulo,enlace,cta,alt,orden,activo,object_position)
select '/campaigns/giro/giro-02-lavanda.webp', 'Baja el volumen del día', 'Lavanda floral y suave: el ritual de tres gotas antes de apagar la luz.', '/productos/aceite-esencial-lavanda', 'Ver Lavanda', 'Espigas de lavanda y aceite esencial Natuaroma para ritual nocturno en el dormitorio', 1, true, null
where not exists (select 1 from public.home_slides where imagen_url = '/campaigns/giro/giro-02-lavanda.webp');
insert into public.home_slides (imagen_url,titulo,subtitulo,enlace,cta,alt,orden,activo,object_position)
select '/campaigns/giro/giro-03-brillador.webp', 'Brillo limpio y aroma cítrico sin vapores pesados', 'Extractos cítricos para devolverle nitidez a gafas, pantallas, vidrios, cuero y accesorios cotidianos.', '/productos/brillador-multiusos', 'Ver Brillador', 'Brillador Multiusos Natuaroma con limón fresco, romero y menta', 2, true, null
where not exists (select 1 from public.home_slides where imagen_url = '/campaigns/giro/giro-03-brillador.webp');
insert into public.home_slides (imagen_url,titulo,subtitulo,enlace,cta,alt,orden,activo,object_position)
select '/campaigns/giro/giro-04-shampoo-romero.webp', 'Espuma botánica y frescura de romero en tu ducha', 'Limpieza suave de uso diario con aroma herbal a romero y un toque cítrico que deja el cabello ligero.', '/productos/shampoo-romero', 'Ver Shampoo', 'Shampoo de Romero Natuaroma de 280 ml con destello de agua fresca', 3, true, null
where not exists (select 1 from public.home_slides where imagen_url = '/campaigns/giro/giro-04-shampoo-romero.webp');
insert into public.home_slides (imagen_url,titulo,subtitulo,enlace,cta,alt,orden,activo,object_position)
select '/campaigns/giro/giro-05-coleccion.webp', 'El aroma del campo, adentro de tu casa.', 'Aceites esenciales destilados por arrastre de vapor, brumas botánicas y cuidado cotidiano hechos en el Quindío sin atajos.', '/tienda', 'Explorar la tienda', 'Colección botánica Natuaroma con aceites esenciales, aceite de oliva con orégano, aromática de limoncillo y crema corporal', 4, true, 'center center'
where not exists (select 1 from public.home_slides where imagen_url = '/campaigns/giro/giro-05-coleccion.webp');
insert into public.home_slides (imagen_url,titulo,subtitulo,enlace,cta,alt,orden,activo,object_position)
select '/campaigns/giro/giro-06-spray.webp', 'Siete plantas andinas en un solo rocío', 'Nuestra mezcla insignia: cítricos brillantes, hojas verdes y fondo cálido para renovar tu casa al instante.', '/productos/ambientador-siete-yerbas', 'Ver Ambientador', 'Ambientador Siete Yerbas Natuaroma en formato atomizador', 5, true, null
where not exists (select 1 from public.home_slides where imagen_url = '/campaigns/giro/giro-06-spray.webp');
insert into public.home_slides (imagen_url,titulo,subtitulo,enlace,cta,alt,orden,activo,object_position)
select '/campaigns/giro/giro-07-ciclobacter.webp', 'Limonaria concentrada en gotero práctico', 'Perfil cítrico, verde e intenso de Cymbopogon citratus para rituales aromáticos de frescura limpia.', '/productos/ciclobacter', 'Ver Ciclobacter', 'Ciclobacter Natuaroma de 20 ml con hojas frescas de limoncillo', 6, true, null
where not exists (select 1 from public.home_slides where imagen_url = '/campaigns/giro/giro-07-ciclobacter.webp');
insert into public.home_espacios (etiqueta,titulo,texto,cta,enlace,imagen_url,orden,activo)
select 'Dormitorio y noche', 'Para cerrar el día sin afán', 'Aromas suaves para la mesa de noche, las sábanas y el último capítulo antes de dormir.', 'Ver aromas de noche', '/productos/aceite-esencial-lavanda', '/campaigns/lavanda.webp', 0, true
where not exists (select 1 from public.home_espacios where imagen_url = '/campaigns/lavanda.webp');
insert into public.home_espacios (etiqueta,titulo,texto,cta,enlace,imagen_url,orden,activo)
select 'Estudio y trabajo', 'Para despejar la mente en el escritorio', 'Notas herbales y frescas que renuevan el aire en mañanas largas o tardes de pantalla.', 'Ver aromas de enfoque', '/productos/aceite-esencial-romero', '/ingredientes/romero.webp', 1, true
where not exists (select 1 from public.home_espacios where imagen_url = '/ingredientes/romero.webp');
insert into public.home_espacios (etiqueta,titulo,texto,cta,enlace,imagen_url,orden,activo)
select 'Baño y ducha', 'Para convertir la ducha en pausa', 'Vapor verde de eucalipto, espuma botánica de romero y sales marinas para el cuerpo.', 'Ver cuidado diario', '/productos/aceite-esencial-eucalipto', '/ingredientes/eucalipto.webp', 2, true
where not exists (select 1 from public.home_espacios where imagen_url = '/ingredientes/eucalipto.webp');
insert into public.home_espacios (etiqueta,titulo,texto,cta,enlace,imagen_url,orden,activo)
select 'Sala, cocina y mesa', 'Para que tu casa huela a bienvenida', 'Brumas de montaña, limoncillo para la sobremesa, orégano para cocinar y brillo cítrico.', 'Ver hogar y mesa', '/productos/ambientador-siete-yerbas', '/products/ambientador-siete-yerbas-foto-1.webp', 3, true
where not exists (select 1 from public.home_espacios where imagen_url = '/products/ambientador-siete-yerbas-foto-1.webp');

