# NUBARIA at PANABI · prototipo local

Presentación conceptual bilingüe del **spa / ecoparque / santuario de bienestar PANABI** en Salento, Quindío. **No publicar.** El Paisaje Cultural Cafetero aparece solo como contexto de la región; no se atribuye un cafetal al parque. Las fotografías del sitio muestran parque, ladera, bosque, agua, flora, aves y vistas.

## Ejecutar

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run build
npm.cmd run preview
```

Abrir `http://localhost:4321/en` o `/es`. En PowerShell, `npm.cmd` evita la política que bloquea `npm.ps1`. No hay despliegue configurado.

## Estructura y recursos

- `src/pages/en.astro`, `es.astro`: rutas de idiomas.
- `src/components/Page.astro`: escenas, mapa esquemático, experiencias, visión y contacto.
- `src/components/PhotoSlot.astro`: fotos reales WebP con `srcset` y carga diferida.
- `src/components/InstitutionalVideo.astro`: escena a pantalla completa con póster y carga diferida de MP4/WebM local. En `Page.astro`, asignar rutas `/media/...` a `institutionalMp4` o `institutionalWebm` cuando llegue el video editado. Sin archivo se ve el póster.
- `src/styles/tokens.css`: tokens de identidad; `site.css`: composición.
- `src/copy/en.ts`, `es.ts`: todo el texto visible por idioma.
- `src/scripts/site.ts`: movimiento, selección, comparador y carga diferida de video. Respeta `prefers-reduced-motion`.
- `src/config/contacts.ts`: único WhatsApp de Luis Alejandro (+57 315 6782778).
- `media-manifest.json`: fotos y clips del sitio, y tres slots pendientes: `coffee-landscape` (foto regional de Jhon), `instagram-panabi` (fotos autorizadas de @panabiecoturismo), `institutional-video` (MP4/WebM y póster). Para fotos nuevas, agregar `slot`, `src`, `srcMobile`, `alt`, `kind: "real"`, `width`, `height`; guardar WebP optimizados en `public/media/`.

El formulario es una maqueta: valida en el navegador y confirma localmente, sin enviar datos. Hace falta definir responsable de datos, destino y dossier antes de publicar. Predios, acceso, usos, permisos, arquitectura y fases son supuestos; el mapa no sustituye un plano. El lote superior es una posibilidad en estudio.

## Ronda 8 · ajustes de Jhon

La bienvenida ocupa exactamente `100svh`, solo con tipografía y niebla de gradientes; la niebla se abre con el scroll hacia el mapa. El video institucional usa MP4 local 1600×700, póster diferido y `object-fit: contain`; el observador inicia carga antes de entrar a la pantalla y pausa fuera. Las luces nocturnas viven en el fondo de toda la sección, detrás de la fotografía; las ondas del paso a la ladera respiran y avanzan con scroll. El perfil de 66 m alinea ambas cajas en cuatro anchos. Ver `CHECKLIST-RONDA-8.md` y `_capturas/ronda8/` para resultados y límites.

## Ronda 7 · guion del santuario

El recorrido abre con cuatro frases ligadas al scroll y el trazo montaña → agua → aire → lumbre. Los símbolos pequeños recorren Tierra → Agua → Aire → Fuego → Éter → Tierra. La bienvenida introduce el spa antes del mapa; la noche, los cinco caminos y el cierre vuelven a traer los rituales a la historia. La sección editorial `#spa` desarrolla ocho experiencias. La primera imagen, `public/media/spa/exp-01-sala-masaje-vista-{1200,2400}.webp`, aparece también en la bienvenida y antes de la tarjeta. `SpaImage.astro` muestra un fondo tonal sin rótulo cuando falta una imagen y cambia automáticamente al WebP al agregarlo.

### Imágenes pendientes del spa

**Ficha de entrega:** proporción **4:3**; máster **2400×1800 px**, mínimo aceptable **1600×1200 px**. Exportar WebP a calidad aproximada **82** y otra versión **1200×900 px** con el mismo encuadre. Usar los nombres `exp-02` a `exp-08` de la tabla, con sufijos `-2400.webp` y `-1200.webp`. `SpaImage.astro` elige la resolución con `srcset` y usa `object-fit: cover`, por lo que el motivo debe tener margen suficiente en los bordes.

Conservar encuadre 4:3, fotografía editorial realista sin rostros, piel identificable, marcas ajenas ni claims terapéuticos. Exportar versiones 1200 y 2400 WebP con el mismo encuadre; evitar agrandar los renders actuales de ~1,5K px a pantalla completa. La nomenclatura se cambia solo en `src/components/SpaImage.astro`.

| Archivo base | Encuadre pedido |
|---|---|
| `exp-02-aromaterapia` | Aceites botánicos, hojas, madera y luz lateral; plano detalle. |
| `exp-03-piedras-volcanicas` | Piedra tibia sobre lino y madera; manos opcionales sin rostro. |
| `exp-04-hidroterapia` | Agua, vapor y bosque en un espacio íntimo, sin personas. |
| `exp-05-infusiones` | Cerámica con infusión y hierbas regionales al atardecer. |
| `exp-06-bano-bosque` | Sendero entre vegetación real del parque, sin arquitectura inventada. |
| `exp-07-silencio` | Sala sobria de descanso en madera, sombra suave y vista al bosque. |
| `exp-08-mesa-origen` | Mesa editorial con ingredientes de la región, sin productos de otra marca. |

También quedan reservados `public/media/propuesta/` para futuras vistas realistas del santuario. No se muestra contenido faltante como si fuera una obra existente. Aunque el pedido inicial decía exp-02..07, la lista contiene **siete** escenas pendientes además de exp-01; por eso el último slot es exp-08.

### Comparadores y encuadre

`TodayCompare.astro` centraliza los dos pares: ladera `lineage-park` ↔ `propuesta-render-{1200,2400}.webp` (16:9) y vista B `opening-alt` ↔ `propuesta-render-b-{1200,2400}.webp` (4:3). La vista A permanece como fotografía normal. Los originales de cada par comparten cámara: en la ladera, la palma y los árboles verticales coinciden; en B, el árbol central, el horizonte y los helechos coinciden. Se usa `object-fit: cover`, posición 50% 48% para ladera y 50% 50% para B, sin zoom adicional. El render aparece a la izquierda; el aviso conceptual se revela cuando la propuesta ocupa más de la mitad.

La doble toma pixelada de agua se sustituyó por `exp-water` y `water-detail`, ambas WebP de 1200/2400; el clip de cascada que retrocedía ya no se carga. El póster de la película posterior se difiere como imagen, evitando que se descargue en el primer viewport. La carga inicial móvil medida en Chromium fue 1.24 MB transferidos en recursos (390 px, `_capturas/ronda7/resultado.json`). Build EN/ES y revisión en 390, 768, 1440 y 1920 px: sin desborde ni advertencias. Ver `CHECKLIST-RONDA-7.md`. Falta comprobar fluidez y nitidez en un teléfono físico.

## Ronda 6 · revisión de Jhon

La revisión usa `CHECKLIST-RONDA-6.md`. La librería propia `src/components/DrawnNature.astro` reúne montaña, agua, hoja, guadua, orquídea, helecho, colibrí y ave con tres pesos de trazo. El comparador `TodayCompare.astro` conserva la foto real del parque a ambos lados y añade una composición provisional a la propuesta. Esa composición **no es un render fotorrealista** y debe sustituirse antes de presentar la proyección como imagen final.

### Renders pendientes, a producir con herramienta gratuita y fotos reales del parque

Usar siempre una fotografía real del parque como base y conservar su topografía, vegetación, horizonte y punto de cámara. Sin personas, manos, productos, edificios existentes inventados, cafetal atribuido al predio ni predios ajenos. Mostrar la propuesta como posibilidad arquitectónica, no como estado actual.

1. **Comparador principal:** desde `lineage-park` (misma cámara y encuadre en ambas mitades), integrar dos pabellones pequeños de madera/guadua y piedra sobre la ladera, sendero permeable y un espejo de agua discreto; luz de mañana nublada, fotografía editorial fotorrealista, sombras y escala coherentes. Exportar 2400×1410 y 1200×705 WebP.
2. **Vista de acceso:** partir de `opening-alt` o `place-ridge`; mostrar solo un sendero de llegada peatonal entre vegetación existente y un umbral ligero, sin carretera nueva representada como aprobada; luz lateral suave, cámara a altura humana, 16:9.
3. **Detalle de experiencia:** partir de `forest-bamboo` o `exp-water`; un espacio de descanso de escala íntima en guadua y madera, sin personas, respetando árboles existentes y pendiente; luz difusa, 4:3.

Comparar cada render con su foto base y aprobar la fidelidad del terreno con Jhon antes de reemplazar el slot. Para el paisaje regional sigue pendiente una foto aportada por Jhon. El máster de video y los SVG de Stitch en G: no fueron accesibles en este entorno; los loops se reproducen desde los archivos locales de 1600×700, todos de menos de 4 MB. El formulario continúa como maqueta sin envío.

## Ronda 5 · 3 dic 2026

- Cuatro loops reales integrados en apertura, luz, lugar y experiencias, con variantes móviles 960×420. Ver `CHECKLIST-RONDA-5.md`, `capturas-ronda-5/` y `public/media/video/manifest-video.json`.
- Primera carga móvil medida en Chromium local: 737.424 bytes antes de desplazarse, dentro del presupuesto de 1,5 MB. Build EN/ES correcto y revisión automatizada de ancho en 320, 390, 768, 1024, 1440 y 1920 px sin desbordes.
- No verificado: contraste de cada cuadro en movimiento con medidor de píxeles, fluidez y consumo en teléfono real, permisos de publicación de los clips, revisión final de Jhon/Lucho. El formulario sigue sin enviar.

## Ronda 4 · 3 dic 2026

- Alcance corregido a PANABI: narrativa del parque, ladera, bosque, agua y paisaje regional. Mapa con parque (≈ 25.488 m², 647 m, 1.605–1.671 m), lote superior en estudio, vía, río y desnivel ≈ 66 m.
- Ecosistema del santuario: parque, experiencias, app de bienestar y comunidad. `Hoy existe` habla solo de ladera boscosa, flora, aves, agua y vistas. Copy EN/ES, SVG, comparador, alt y manifiesto depurados.
- Fotos pendientes y video institucional preparados; no se incorporaron medios externos sin revisar. Foto real protagonista, tratamiento de paleta, volumen visual, declaración global de concepto, crédito enlazado a Xcala Labs y WhatsApp único conservados.
- `npm.cmd run build` pasó en este entorno. Falta inspección visual de ronda 4 en navegador y prueba de peso/fluidez en teléfono real; Claude puede compilar y capturar.

## Rondas 2–3

El prototipo incorporó paralaje, recorrido de luz, mapa con descenso al scroll, fotografía WebP real y dos clips ambientales sin audio. Se verificaron antes las vistas EN/ES en varios anchos. Esas capturas documentan el estado anterior y no sirven para aprobar el alcance de esta ronda. No hubo publicación ni commit.
