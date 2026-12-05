# PANABI · NUBARIA · ronda 8b

Estado: **verificado localmente**, sin commit ni despliegue.

| Ajuste | Verificación |
|---|---|
| Welcome | Etiqueta y wordmark centrados: centros x=195/195 px a 390 y 720/720 px a 1440. Bloque ocupa 100svh y queda centrado verticalmente. Niebla con tres capas radiales, contraste y deriva lenta; GSAP la abre al avanzar al mapa. Capturas `390/1440-welcome.jpg`. |
| Movimiento reducido | Nubes estáticas (`animation-name: none`) en 390 y 1440. Capturas `390/1440-welcome-reduced.jpg`. |
| Video | Marco lleno con `object-fit: cover`, 1600×700 de origen; altura 532 px a 390 y 810 px a 1440, sin bandas vacías. Texto sobre el clip con degradado. `currentTime` avanzó 1,12 s en cada ancho; `readyState=4`. Capturas `390/1440-video.jpg`. El clip sigue siendo el loop ambiental disponible, no un máster institucional. |
| Spa | Ocho imágenes cargaron y decodificaron en ambos anchos. Las siete nuevas exp-02..08 se inspeccionaron en `390/1440-spa-02..08.jpg`: proporción 4:3, motivos principales visibles, sin franjas ni fondos de relleno. `srcset` escoge la variante 1200 con `loading=lazy`; ancho representado máximo 615 px en escritorio, 350 px en móvil. |
| Carga inicial móvil | 1.167.948 bytes al evento `load` a 390 px, bajo el límite de 1.500.000 bytes. Las fotos del spa quedan fuera de la carga inicial. |
| Compilación y consola | `npm.cmd run build` OK; Playwright Chromium sin errores de consola en 390/1440. Resultados completos en `_capturas/ronda8b/resultado.json`. |

Límite: inspección en Chromium local; pendiente prueba visual y táctil en teléfono físico. La bitácora global está fuera de la raíz con permiso de escritura de esta sesión.
