# PANABI · ronda 8 · correcciones de Jhon

Build Astro EN/ES: **pasa**. Playwright Chromium: 390, 768, 1440 y 1920 px sin errores de consola ni desborde. Capturas de los ocho puntos a 390 y 1440 px, resultados medidos en `_capturas/ronda8/resultado.json` y movimiento en `_capturas/ronda8/movimiento.json`. Carga inicial a 390 px: **1.244.818 bytes transferidos** (medición local al evento `load`, bajo 1,5 MB). No sustituye una prueba en teléfono físico.

| # | Estado | Evidencia y límite |
|---|---|---|
| 1. Película institucional | Hecho | El contenedor perdió su posición absoluta en ronda 7; se restauró su caja, se retrasaron póster y fuentes, MP4 primero, `muted playsinline loop`, carga anticipada y pausa fuera de pantalla. En 390 px `currentTime` 2,20→3,66 s; en 1440 px 2,17→3,64 s, `readyState=4`, fuente MP4 1600×700, `object-fit: contain`. `390/1440-video-a/b.jpg`. El clip disponible es un loop ambiental, no el máster institucional definitivo. |
| 2. Bioluminiscencia | Hecho | 24 luces en móvil y 38 en escritorio, situadas en `.light-fixed` detrás de `.light-art`; en noche opacidad .88 a 390 px, foto sin luces encima. Nodos creados una vez; observador pausa la animación fuera de pantalla. `390/1440-bioluminescence.jpg`. Fluidez en teléfono físico pendiente. |
| 3. Perfil 66 m | Hecho | Cajas de cifra y curva alineadas arriba y abajo: 190 px ambas a 390/768; 260 px ambas a 1440/1920, diferencia de bordes 0 px. `390/1440-profile.jpg` y JSON. |
| 4. Mapa | Parcial | Relieve con degradado y sombra, mayor diferencia de grosor/tono en curvas, río con brillo y diez hojas SVG de trazo orgánico. Textos, descenso y rótulos conservados. `390/1440-map.jpg`. Es mapa conceptual; falta aprobación estética de Jhon. |
| 5. Bienvenida | Hecho | Imagen retirada; texto centrado en caja `100svh`, niebla de gradientes que deriva y se disipa con scroll; puente tonal inferior al mapa. `390/1440-welcome.jpg`; con movimiento reducido animación `none`. |
| 6. Símbolo hero | Hecho | Tamaño 105 px móvil y hasta 180 px escritorio, alejado del borde y separado del titular; conserva transformación/nombre. `390/1440-hero-element-es.jpg`. |
| 7. Ondas | Hecho | Cinco arcos con trazo variable, respiración desfasada en `transform/opacity` y parallax de scroll. Capturas aisladas A/B con SHA256 distintos y transformaciones distintas a 390/1440; `_capturas/ronda8/*-waves-isolated-*.png`, `movimiento.json`. Movimiento reducido estático. |
| 8. Spa | Parcial | `SpaImage.astro` acepta `srcset` 1200/2400, 4:3 y `object-fit: cover`; ficha de exportación en README. `390/1440-spa.jpg`. Faltan las imágenes `exp-02` a `exp-08` que debe aportar Jhon. |

Sin commit ni despliegue. La bitácora global `C:\Users\HP\Desktop\XCALA\06-documentos\BITACORA-IAS.md` queda pendiente de actualizar porque está fuera de la raíz con escritura de esta sesión.
