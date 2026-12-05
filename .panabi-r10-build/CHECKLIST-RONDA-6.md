# PANABI · ronda 6 · revisión de Jhon

Estado comprobado en la web local EN; el build genera EN y ES. **Hecho** indica implementación verificada en código o Chromium; **parcial** deja una dependencia o inspección pendiente. Sin publicación ni commit.

| # | Estado | Evidencia y límite |
|---|---|---|
| 1. Apertura | Hecho | `Page.astro`: loop panorámico de valle y flecha en un solo SVG centrado en x=8; capturas `capturas-ronda-6/en-{390,768,1440,1920}-hero.png`. |
| 2. Terreno | Parcial | `Page.astro`, `round6.css`, `site.ts`: curvas de nivel, río animado, textura de vía, relieve y trazado al scroll. Falta revisión artesanal visual de Jhon frente a los SVG originales de G:. |
| 3. Descenso 66 m | Hecho | `land-profile` llena el cierre del mapa con línea de altitud 1.671→1.605 m, sombra y flora; `draw-path` responde al scroll. |
| 4. Día de luz | Hecho | `paintLight()` interpola cielo, vegetación, tinta, fondo, riel y tratamiento del metraje para las seis horas mediante progreso continuo de scroll. |
| 5. El lugar | Parcial | Cuatro `lineage-photo` cambian con `data-lineage` y usan slots distintos: parque, bosque, agua y vista de valle. La foto regional propia de Jhon sigue pendiente. |
| 6. Cinco experiencias | Hecho | `exp-table` en `media-manifest.json` usa foto real de guadual; las otras cuatro conservan las fotos aprobadas. |
| 7. Loops y nitidez | Parcial | `ffprobe`: móvil 960×420, 420 kb/s en hero; escritorio 1600×700, 1,88 Mb/s. `site.ts` sirve ahora 1600×700 en todo ancho; se quitaron filtros en los loops. Capturas de luz t=0, 2 y 4 s en `capturas-ronda-6/`. El máster G: dio acceso denegado, por lo que no se reencodó desde origen ni se pudo comprobar mejora absoluta en teléfono real. Todos los MP4 usados pesan <4 MB. |
| 8. Lugar en movimiento | Hecho | `InstitutionalVideo.astro` tiene muted, playsinline, loop, autoplay, póster y MP4 primero; `site.ts` carga y reproduce con observer y `canplay`. Chrome local: `currentTime` avanzó ≈1,4 s en cada ancho 390/768/1440/1920, sin error de página. |
| 9. Ecosistema | Hecho | `ecosystem-connections` dibuja tres curvas al scroll; nodos entran escalonados, con ilustraciones de hoja, agua y colibrí. Colibrí conservado. |
| 10. Hoy y propuesta | Parcial | `TodayCompare.astro` tiene slider, foto real a ambos lados y composición provisional de pabellones/agua/guadua. Falta render fotorrealista basado en foto real; prompts y encuadres en README. |
| 11. Lo posible y lo actual | Hecho | `vision-image` usa `forest-bamboo` con encuadre distinto y parallax; `vision-now` tiene dibujo de montaña. |
| 12. Tarjeta de propuesta | Hecho | Tarjeta y cuatro fases conservadas. Se afinó solo la frase de Concept/Concepto para evitar “idea” como texto abierto. |
| 13. Aviso legal | Hecho | Aviso EN/ES movido al pie global, centrado y en cuerpo discreto; fuera de la tarjeta. |
| 14. Cierre | Parcial | Montaña y WhatsApp se transforman por escala, rotación y opacidad ligada al scroll; estado final estático en `prefers-reduced-motion`. Es una metamorfosis visual, aún no un morph geométrico de un único path. Dossier conservado; WhatsApp solo Luis Alejandro. |
| 15. Detalles y anchos | Parcial | `npm.cmd run build` OK. Chrome local con Playwright: 390/768/1440/1920, desborde horizontal 0, video avanza, sin errores JS. Capturas hero/video en `capturas-ronda-6/`. Faltan recorrido visual completo por sección, ES y prueba en teléfono físico (hover táctil, fluidez y contraste del video). |

No se accedió a G: por `Acceso denegado`; los SVG de Stitch y el máster se mantienen pendientes de contraste. No se instalaron paquetes ni se ejecutaron descargas.
