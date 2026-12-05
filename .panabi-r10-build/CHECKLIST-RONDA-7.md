# PANABI · ronda 7 · revisión de Jhon

Build local EN/ES: **pasa**. Chromium local en 390, 768, 1440 y 1920 px: **0 desbordes, 0 errores/advertencias de consola**. Movimiento reducido comprobado en ES a 390/1440. Evidencia: `_capturas/ronda7/resultado.json` y JPG por sección. No se publicó ni se hizo commit.

| # | Estado | Evidencia y límite |
|---|---|---|
| 1. Hero | Parcial | Cuatro frases EN/ES cambian con scroll (estados registrados en JSON); trazo de montaña cambia de forma y el símbolo recorre cinco elementos hasta Tierra; flecha centrada. Capturas hero 390/1440. El morph geométrico precisa revisión en teléfono real por fluidez y calidad del trazo. |
| 2. Welcome | Hecho | `#welcome` entre hero y mapa, wordmark, frase y sala de masaje. Capturas EN/ES 390/1440. |
| 3. Mapa | Parcial | Se agrandó SVG, añadieron sombreado y vegetación; rótulo fijo ≈66 m con 1.671→1.605 m; perfil en retícula sin flor/rama. Conservados textos en scroll y curva. La cartografía aún usa base SVG esquemática; falta aprobación visual artesanal de Jhon. |
| 4. Luz nocturna | Parcial | 24 luces móviles/38 escritorio, distribución fija, halo y deriva CSS; opacidad sube entre hora dorada, azul y noche, pausa fuera de pantalla y estado estático con movimiento reducido. Captura `390-light-night.jpg` muestra aparición en hora azul; falta validar noche y rendimiento en teléfono físico. |
| 5. Ladera | Hecho | Onda/montaña sobre fotografía ligada al scroll con transform; fotografías conservadas. Captura `390-lineage.jpg`. |
| 6. Cinco caminos | Parcial | Reemplazados ambos clips de agua por WebP reales `exp-water` y `water-detail`; captura 2x `390-water-2x.jpg`: 1200 px fuente para 193,5 px CSS por toma (3,1× sobre DPR2), sin pixelación de compresión del video. La toma original sigue algo suave y requiere aprobación visual de Jhon. |
| 7. Ecosistema | Hecho | Se conserva animación; movido nodo santuario para evitar cruce con el centro en móvil. Captura `390-ecosystem.jpg`. |
| 8. Ladera Hoy/Propuesta | Hecho | Eliminada composición SVG; render real y foto real en comparador 16:9, misma cámara. Aviso gradual tras 50%. Capturas `390/1440-compare--slope.jpg`. |
| 9. Videos | Hecho | `clip-cascada-roca.mp4` retirado del DOM; resto de loops conserva fuentes y carga diferida. Ronda 6 verificó avance de los restantes; en esta ronda no se realizó otra inspección cuadro a cuadro del material completo. |
| 10. Spa + 10b/10c | Parcial | Spa intercalado en bienvenida, noche, cinco caminos y coda; ocho bloques editoriales EN/ES, exp-01 real, exp-02..08 con slots y fondos tonales; segundo comparador B con render real, vista A sin comparador. Faltan siete imágenes del spa de Jhon. |
| 11. Limpieza + 11b | Hecho | Selectores GSAP obsoletos retirados; sin advertencias en Chromium; renders entregados usados en ambos comparadores, sala de masaje como imagen protagonista. Póster posterior diferido; recursos iniciales móviles 1.243.580 bytes transferidos en 390 px, bajo 1,5 MB. No se encontraron `transition: all`. |
| 12. Anchos y estados | Parcial | Build y capturas 390/768/1440/1920 EN; 390/1440 ES con movimiento reducido; 0 desbordes y 0 avisos JS/HTTP. Entrada de comparadores por teclado y foco definidos en CSS. Falta prueba táctil, hover y fluidez en teléfono físico. |

Encuadre: ladera 50% 48% y vista B 50% 50%, `object-fit: cover`, sin escala adicional. Ambas parejas comparten posición de palma/árbol central y horizonte según inspección de las imágenes fuente. La primera carga se midió con `performance.getEntriesByType('resource')` al evento `load`; no equivale a una medición en red celular.
