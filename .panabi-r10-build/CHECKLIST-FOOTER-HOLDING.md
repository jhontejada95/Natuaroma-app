# PANABI · NUBARIA · Footer común del holding Natuaroma

Estado: **verificado localmente**, sin commit ni despliegue.

## Cambios realizados

- `src/components/HoldingFooter.astro`: componente Astro basado en `proyectos-especiales/natuaroma-holding/footer-comun/footer-astro.html`, adaptado a la identidad NUBARIA (paleta verde/oscuro `--forest-night` / `#19261d`, marfil `--cloud-ivory`, acento `--guadua-honey`, tipografías `Crimson Pro` / `Commissioner` / `Spline Sans Mono`, `<Isotipo />` y trazos SVG de arco y cresta andina).
- `src/layouts/Site.astro`: montado `<HoldingFooter copy={c} />` después de `</main>` (landmark `contentinfo` de nivel superior) y antes de `.mobile-bar`, conservando intactos `#contact`, el formulario de dossier, la transición montaña → WhatsApp y el cierre propio de NUBARIA.
- `src/copy/en.ts` y `src/copy/es.ts`: bloque `holdingFooter` bilingüe (EN y ES en trato de usted, sin claims de salud, sin ciudades en marketing).
- `scripts/verificar-footer-holding.mjs`: script de verificación local sobre `dist/` con Playwright Chromium y capturas en `_capturas/footer-holding/`.

## Checklist de verificación

| Criterio | Resultado | Evidencia |
|---|---|---|
| Fuente Codex integrada | OK | Estructura, proyectos, enlaces institucionales y legal tomados de `footer-comun/footer-astro.html`. |
| Enlaces principales exactos | OK | Tienda `https://www.natuaroma.shop`, App `https://www.natuaroma.shop/app`, NUBARIA `https://nubaria.natuaroma.shop` (`aria-current="page"`). |
| Cierre WhatsApp intacto | OK | `#contact`, `#dossier-form` y `a.whatsapp-link` verificados en DOM y captura `390-en-whatsapp-cierre.jpg`. |
| Identidad NUBARIA | OK | Fondo oscuro verde, tokens de `tokens.css`, `<Isotipo />` y trazos SVG decorativos de cresta/arco. |
| EN y ES vía `src/copy` | OK | `/en` y `/es` verificados; cero textos hardcodeados en `HoldingFooter.astro`. |
| Sin `transition: all` | OK | Solo transiciones explícitas (`color`, `transform`); comprobado en código y en Playwright (`hasTransitionAll: false`). |
| Accesibilidad | OK | Landmark `<footer>` fuera de `<main>` con `aria-label`, 2 `<nav aria-label>`, listas semánticas, foco `:focus-visible`, `target="_blank" rel="noopener noreferrer"` + aviso `.sr-only` de nueva pestaña, áreas táctiles de `44px`. |
| Responsive 390 / 768 / 1440 / 1920 | OK | `horizontalOverflow: false` en los 4 anchos en EN y ES; en `390` y `768` el bloque legal queda despejado sobre `.mobile-bar` (`legalClearedMobileBar: true`). |
| `prefers-reduced-motion` | OK | Regla dedicada en `HoldingFooter.astro`; en Chromium con `reducedMotion: 'reduce'` (390 y 1440), `transitionProperty: none`. |
| `npm run build` | OK (con nota de entorno) | Sin env var falla en sandbox por `EPERM: mkdir C:\Users\HP\AppData\Roaming\astro\Config` (`@astrojs/telemetry`); con `ASTRO_TELEMETRY_DISABLED=1`, `npm.cmd run build` compila limpio (`2 page(s) built`, `/en`, `/es`, `/`). |
| Consola y capturas Playwright | OK | 0 errores JS/consola. Capturas e informe en `_capturas/footer-holding/` (`390/1440-en/es-footer.jpg`, `*-footer-only.jpg`, `768-es-footer.jpg`, `1920-en-footer.jpg`, `390-en-whatsapp-cierre.jpg`, `resultado.json`). |

## Pendientes / notas

- El nombre provisional `Balance App` / `App Balance` queda centralizado en `src/copy/en.ts` y `src/copy/es.ts` para actualizarse cuando Jhon elija el nombre definitivo.
- Validación visual realizada en Chromium local; queda pendiente revisión en teléfono físico cuando Jhon apruebe despliegue.
- Sin commit, sin despliegue, sin llaves ni APIs de pago.
