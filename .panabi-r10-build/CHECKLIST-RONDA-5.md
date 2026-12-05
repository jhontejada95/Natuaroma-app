# Checklist de entrega · PANABI ronda 5 · 2026-12-03

- [x] Cuatro loops reales del manifiesto: valle en apertura, copas y orquídeas en luz, corteza y helecho en el lugar, flora en experiencias. Composición panorámica 16:7 aproximada (metraje 1920×840, 2.29:1).
- [x] Póster visible antes de reproducir; `muted playsinline loop preload="none"`. Fuentes MP4/WebM asignadas por `IntersectionObserver` solo al entrar en pantalla; pausa al salir o al ocultar pestaña.
- [x] `prefers-reduced-motion`, `saveData` y conexiones 2G/3G dejan el póster fijo. En móvil se sirve MP4 960×420 de 190–643 KB; WebM móvil disponible como respaldo. `ffprobe`: solo pista de video.
- [x] Tratamiento común con saturación suave, sepia, viñeta y gradientes de lectura. Titulares de apertura legibles en las capturas; sin rótulos sobre la imagen.
- [x] Sin kickers visibles sobre títulos, gradiente de texto, numeración decorativa ni `transition: all`. Transiciones nuevas solo de transformación u opacidad; `100dvh`; estado hover condicionado a `hover:hover`.
- [x] `npm.cmd run build` pasó para /en y /es. Chromium local: capturas ES y medición de límites EN/ES a 320, 390, 768, 1024, 1440 y 1920 px; sin desborde horizontal, título y entradilla dentro de la apertura en los seis.
- [x] Medición de recursos iniciales sin compresión de red en 320 y 390 px: 737.424 bytes (≈0,74 MB), incluidos HTML, CSS, JS, fuentes, póster y loop móvil. Los demás loops no se solicitan antes de desplazarse.
- [x] Prueba de desplazamiento: loops vistos se cargan por separado y los anteriores quedan pausados. Pruebas con movimiento reducido y `saveData`: cero elementos `source` añadidos.
- [ ] Revisión de contraste con instrumental de píxeles durante todos los cuadros y fluidez en teléfono real. Capturas locales de escritorio y móvil sirven como revisión visual preliminar.
- [ ] Revisión final de Jhon/Lucho, permisos de uso y publicación. El formulario continúa como prototipo sin envío.

No se publicó ni se hizo commit.

