-- PROPUESTA SIN APLICAR. Verificar cuenta, organización, project ref y entorno antes de ejecutar.
-- Destino esperado: SPA NATUAROMA / sjiyzmnoxfseforxufhf.
-- g26 Parte B: políticas RLS para editor de novedades de Balaria, bucket de imágenes y seed inicial.

-- (a) RLS y GRANTs explícitos en public.novedades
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

-- (b) Bucket público de Storage para imágenes de novedades de Balaria
insert into storage.buckets (id, name, public)
values ('balaria-novedades', 'balaria-novedades', true)
on conflict (id) do nothing;

drop policy if exists balaria_novedades_public_read on storage.objects;
create policy balaria_novedades_public_read
  on storage.objects
  for select
  to public
  using (bucket_id = 'balaria-novedades');

drop policy if exists balaria_novedades_admin_insert on storage.objects;
create policy balaria_novedades_admin_insert
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'balaria-novedades'
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

drop policy if exists balaria_novedades_admin_update on storage.objects;
create policy balaria_novedades_admin_update
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'balaria-novedades'
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  )
  with check (
    bucket_id = 'balaria-novedades'
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

drop policy if exists balaria_novedades_admin_delete on storage.objects;
create policy balaria_novedades_admin_delete
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'balaria-novedades'
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

-- (c) Seed inicial con las 6 novedades de src/lib/balariaContent/novedades.json
insert into public.novedades (slug, title, summary, body, image_url, published_at)
values
  (
    $b$pasta-tibia-aceite-oliva-oregano$b$,
    $b$Pasta tibia y pan artesanal con Aceite de Oliva con Orégano$b$,
    $b$Una preparación sencilla en 15 minutos usando el macerado artesanal de 250 ml en crudo para conservar sus notas cálidas de orégano y oliva.$b$,
    $b$Cocinar no tiene que ser complicado para disfrutarse con calma. Cuando un ingrediente tiene carácter propio, bastan pocos elementos y un cierre en crudo para transformar una cena cotidiana.

Nuestro Aceite de Oliva con Orégano (250 ml) es un macerado natural pensado para la cocina diaria. Al agregarlo al final de la preparación —y no a fuego alto— sus notas herbales, especiadas y afrutadas de oliva se sienten limpias y redondas desde el primer aroma.

Qué necesitas (2 porciones):
- 2 cucharadas de Aceite de Oliva con Orégano Natuaroma (250 ml).
- 200 g de pasta corta o larga.
- 1 taza de tomates cherry partidos por la mitad y 1 diente de ajo laminado suave.
- Sal marina al gusto y rebanadas de pan artesanal tostado.

Preparación paso a paso:
1. Cocina la pasta al dente en abundante agua con sal y reserva tres cucharadas del agua de cocción.
2. En una sartén a fuego medio-bajo, dora suavemente los tomates cherry y el ajo durante 4 minutos hasta que los tomates ablanden.
3. Agita con suavidad la botella de Aceite de Oliva con Orégano para integrar sus aromas naturales.
4. Mezcla la pasta tibia con los tomates y un chorrito del agua de cocción. Sirve en el plato y rocía el aceite en crudo justo antes de llevar a la mesa.

Idea adicional para compartir: sirve un cuenco pequeño con Aceite de Oliva con Orégano y una pizca de sal marina para acompañar el pan tibio o vegetales asados.

Cuidado del producto: producto alimenticio de uso culinario. Consérvalo bien cerrado en un lugar fresco, seco y protegido de la luz directa.$b$,
    $b$/balaria/novedades/pasta-tibia-aceite-oliva-oregano.webp$b$,
    now()
  ),
  (
    $b$tarde-fresca-aromatica-limoncillo$b$,
    $b$Dos maneras de disfrutar la Aromática Orgánica de Limoncillo: tibia o fría con limón$b$,
    $b$Del dulzor acaramelado de la panela orgánica a la frescura cítrica del limoncillo: dos preparaciones rápidas según el clima de tu tarde.$b$,
    $b$En el Quindío, la aromática de la tarde es una pausa que invita a conversar o simplemente mirar por la ventana unos minutos. Nuestra Aromática Orgánica de Limoncillo (400 g) reúne dos ingredientes simples: panela orgánica y aceite esencial de limoncillo, listos para disolverse en minutos.

Opción 1 · Vaso frío para tardes soleadas:
1. Coloca una cucharada de Aromática Orgánica de Limoncillo en un vaso.
2. Añade un tercio de agua al clima y revuelve hasta que la panela orgánica se disuelva por completo.
3. Agrega abundante hielo, completa con agua fría y suma unas gotas o una rodaja fina de limón fresco.

Opción 2 · Taza tibia para cerrar la jornada:
1. Sirve una cucharada (ajustando a tu gusto) en tu taza favorita.
2. Agrega agua caliente sin dejar que hierva en exceso y mezcla bien.
3. Deja reposar un minuto para disfrutar el aroma cítrico y herbal antes del primer sorbo.

Consejo de conservación: al ser un producto alimenticio con panela orgánica, guarda el empaque siempre bien cerrado en un lugar fresco y seco para evitar la humedad.$b$,
    $b$/balaria/novedades/tarde-fresca-aromatica-limoncillo.webp$b$,
    now()
  ),
  (
    $b$ambientar-cada-rincon-siete-yerbas$b$,
    $b$Cómo renovar el aire de casa con Siete Yerbas y notas verdes$b$,
    $b$Pequeños gestos cotidianos para usar el Ambientador Siete Yerbas en la sala, el estudio y la ropa de cama sin recargar los espacios.$b$,
    $b$El aroma de un hogar cambia por completo cómo se siente entrar a él al final del día. El Ambientador Siete Yerbas (120 ml) reúne siete notas botánicas de nuestra tradición quindiana: eucalipto, naranja, ciprés, limonaria, limoncillo, cúrcuma y benjuí.

En lugar de cubrir el ambiente con fragancias intensas, funciona mejor como un gesto ligero y cotidiano:

1. Primero ventila, luego atomiza: abre una ventana durante cinco minutos para dejar circular el aire. Cierra, agita suavemente el frasco y atomiza dos o tres veces hacia el centro de la habitación.
2. En textiles a distancia segura: para cortinas, almohadas o cobijas, rocía a unos 30 cm de distancia sin humedecer las telas. Así la estela cítrica y herbal acompaña sin resultar pesada.
3. Para espacios de estudio o trabajo: si además tienes Aceite Esencial de Eucalipto (5 ml), resérvalo para el difusor en la mañana y deja Siete Yerbas para refrescar la sala al volver a casa por la tarde.

Uso seguro: producto de uso ambiental y en textiles. No ingerir, mantener fuera del alcance de niños y mascotas, y evitar el contacto directo con ojos, rostro y superficies delicadas.$b$,
    $b$/balaria/novedades/ambientar-cada-rincon-siete-yerbas.webp$b$,
    now()
  ),
  (
    $b$cuidado-diario-del-hogar-brillador-multiusos$b$,
    $b$Cuidado sencillo para pantallas, gafas, vidrios y cuero sin aromas sintéticos pesados$b$,
    $b$Cómo sacar partido al Brillador Multiusos en tus objetos de todos los días manteniendo cada superficie protegida y con acabado limpio.$b$,
    $b$Limpiar los objetos que tocamos todos los días —las gafas, el celular, la pantalla del computador, los espejos o unos zapatos de cuero— puede ser un gesto breve y agradable cuando no hay vapores fuertes de por medio.

El Brillador Multiusos Natuaroma (120 ml), elaborado con extractos cítricos, está pensado para devolver limpieza y luminosidad dejando una estela fresca y discreta.

Tres reglas prácticas para usarlo bien:
1. En pantallas y gafas, siempre al paño: apaga el equipo y atomiza una pequeña porción sobre un paño limpio de microfibra, nunca directamente sobre la pantalla. Limpia con movimientos circulares suaves y seca con el otro lado del paño.
2. En vidrios, espejos y accesorios metálicos: retira primero el polvo suelto, aplica una porción moderada y pule con el lado seco para evitar marcas.
3. En calzado y artículos de cuero: haz siempre una comprobación previa en una zona pequeña y poco visible antes de aplicarlo en toda la pieza.

Para cerrar una mañana de orden en casa, puedes complementar la limpieza con dos atomizaciones al aire de Ambientador Siete Yerbas.

Precauciones: producto exclusivo para limpieza de superficies. No ingerir ni aplicar sobre la piel. Mantener fuera del alcance de niños y mascotas y evitar el contacto con los ojos.$b$,
    $b$/balaria/novedades/cuidado-diario-del-hogar-brillador-multiusos.webp$b$,
    now()
  ),
  (
    $b$guia-de-aromas-para-preparar-tu-noche$b$,
    $b$Guía de aromas para preparar tu espacio antes de dormir$b$,
    $b$Cómo bajar el ritmo al caer la tarde usando notas florales, cítricas suaves y herbales para crear una atmósfera serena en tu dormitorio.$b$,
    $b$Preparar el descanso suele empezar mucho antes de apagar la luz. Más que buscar soluciones inmediatas, ayuda crear pequeñas señales cotidianas que le indiquen al día que ya está cerrando: bajar las lámparas, ordenar la mesa de noche y elegir un aroma tranquilo.

Tres momentos simples para tu rutina nocturna:

1. Al cerrar la tarde (transición suave): si quieres pasar del ritmo de trabajo a la calma de casa, usa en tu difusor 2 gotas de Aceite Esencial de Naranja con 3 gotas de Aceite Esencial de Lavanda. El contraste cítrico y floral suaviza el ambiente de la sala.
2. Una hora antes de acostarte (textiles y aire): acomoda las cobijas y atomiza Ambientador Siete Yerbas a unos 30 cm sobre cortinas o ropa de cama para renovar el aire del dormitorio.
3. Media hora antes de descansar (calma floral): agrega de 3 a 5 gotas de Aceite Esencial de Lavanda en el difusor con agua mientras lees o escuchas el audio Cierre tranquilo en Balaria. Apaga el difusor al entrar a la cama.

Recordatorio de uso seguro: los aceites esenciales son de uso externo únicamente y nunca deben ingerirse. Si los aplicas sobre la piel, diluye siempre 1 gota en una cucharada de aceite vegetal portador y realiza comprobación previa. Con el Aceite Esencial de Naranja, evita la exposición solar directa durante las 12 horas siguientes si tuvo contacto diluido con la piel. Mantén todos los frascos fuera del alcance de niños y mascotas.$b$,
    $b$/balaria/novedades/guia-de-aromas-para-preparar-tu-noche.webp$b$,
    now()
  ),
  (
    $b$treinta-anos-herbolaria-salento-natuaroma$b$,
    $b$Más de treinta años de herbolaria en las montañas de Salento$b$,
    $b$De una pequeña cocina en el Quindío a la Finca San Pedro en la vereda San Juan: la historia real detrás de cada frasco de Natuaroma.$b$,
    $b$Detrás de cada aroma que acompaña tus pausas en Balaria hay un oficio paciente que comenzó hace más de treinta años en el corazón del Eje Cafetero.

Natuaroma nació en el departamento del Quindío, en la Finca San Pedro, vereda San Juan, municipio de Salento, muy cerca de Armenia. Desde el inicio, la inspiración vino de la biodiversidad de nuestras montañas andinas y del conocimiento tradicional sobre las plantas que ha pasado de generación en generación en el campo colombiano.

Los primeros aceites esenciales tomaron forma en una pequeña cocina, con una convicción sencilla y firme: acercar productos botánicos auténticos, trabajados sin afán y sin atajos, respetando el carácter limpio de cada planta y su relación con la tierra que la vio crecer.

Más de tres décadas después, esa misma filosofía sigue guiando el trabajo diario en Salento: investigar, destilar y desarrollar aceites esenciales y derivados botánicos que lleven el aire de la montaña a los gestos sencillos de cada día —desde unas gotas de eucalipto, lavanda o romero en tu espacio, hasta una mezcla como Siete Yerbas para renovar el hogar.

Balaria nace justamente para prolongar ese cuidado en tu rutina: que cada producto Natuaroma que llega a tu casa venga acompañado de ideas claras, uso seguro y momentos de calma cotidiana.$b$,
    $b$/balaria/novedades/treinta-anos-herbolaria-salento-natuaroma.webp$b$,
    now()
  )
on conflict (slug) do nothing;
