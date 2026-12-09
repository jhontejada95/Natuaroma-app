# Mapa de assets visuales · Natuaroma

Referencia rápida **espacio → carpeta / archivo** para evitar confundir banners panorámicos con fotos de producto o ingredientes.

| Espacio en la tienda | Carpeta / archivo | Formato recomendado | Fuente en código | Notas |
|---|---|---|---|---|
| **Hero (diapositiva 1)** | `public/campaigns/hero-227.webp` | 2000×688 (WebP), producto a la derecha y espacio libre a la izquierda | `src/lib/storeCampaigns.ts` | Primera diapositiva fija del carrusel principal. `hero-228..230.webp` son copias previas de eucalipto, shampoo y brillador (no usadas en el carrusel). |
| **Giro (diapositivas 2 a 8)** | `public/campaigns/giro/giro-01-eucalipto.webp` … `giro-07-ciclobacter.webp` | 2000×688 (WebP), producto a la derecha; texto solo en el 45 % izquierdo | `src/lib/storeCampaigns.ts` + `src/components/CampaignCarousel.tsx` | **No usar `/products/*.webp` aquí.** Ver alertas abajo sobre `05` y `06`. |
| **Momentos (videos cortos)** | `public/ugc/*.mp4` + póster `public/ugc/*.jpg` | Vertical 9:16 | `src/lib/storeMoments.ts` + `src/components/StoreMoments.tsx` | `lavanda`, `siete-yerbas`, `romero`, `cipres`. |
| **Ingredientes (cards y páginas `/ingredientes/[slug]`)** | `public/ingredientes/<slug>.webp` (hero) y `public/ingredientes/<slug>-800.webp` (cards y sección sensorial) | 4:3 / 3:2 con `object-cover` uniforme | `src/lib/storeIngredients.ts` + `src/components/IngredientVisual.tsx` | 6 plantas: `eucalipto`, `lavanda`, `romero`, `cipres`, `menta`, `limoncillo`. `public/ingredients/*.svg` son ilustraciones heredadas sin uso activo. |
| **Productos (catálogo, fichas y miniaturas)** | `public/products/*.webp` (`-480`, `-960` y base) | Fondo claro/blanco, `object-contain` con padding interno | `src/lib/productImages.ts` | Usados en `ProductCard`, `ProductGallery`, carrito y widget flotante de ingredientes. |
| **Espacios de Home («Explora a tu manera»)** | `public/campaigns/lavanda.webp`, `public/ingredientes/romero.webp`, `public/ingredientes/eucalipto.webp`, `public/products/ambientador-siete-yerbas-foto-1.webp` | Fotografía editorial `object-cover` | `src/app/page.tsx` | 4 tarjetas de momentos/espacios del hogar. |
| **Landing Balaria y ecosistema** | `public/images/conoce-balaria-original.webp` (alternativa: `conoce-balaria-real.webp`), `public/images/nubaria-concept.webp`, `public/balaria/*`, `public/team/alvaro-serna-original.png` | WebP / PNG optimizados | `src/app/page.tsx`, `src/app/app/page.tsx`, `src/components/ExpertSection.tsx` | Los dos teléfonos de Balaria van a la derecha con texto a la izquierda. |

## Detalle del carrusel Giro (`public/campaigns/giro/`)

1. `giro-01-eucalipto.webp` (2000×688) → `/productos/aceite-esencial-eucalipto`
2. `giro-02-lavanda.webp` (2000×688) → `/productos/aceite-esencial-lavanda`
3. `giro-03-brillador.webp` (2000×688) → `/productos/brillador-multiusos`
4. `giro-04-shampoo-romero.webp` (2000×686) → `/productos/shampoo-romero` (fondo verde más vivo; el CSS aplica un velo suave izquierdo para asegurar contraste de tinta verde oscuro)
5. `giro-05-coleccion.webp` (2000×1126) → `/tienda` (**nota:** es más alta que 2000×688; se encuadra con `object-cover` y `object-position: center`, lo que recorta parte de la tapa superior del aceite de oliva y la base inferior de piedra; reexportar a 2000×688 si se desea ver el bodegón completo)
6. `giro-06-spray.webp` (2000×688) → `/productos/spray-miorrelajante` (**alerta visual:** actualmente esta imagen muestra los frascos ámbar del Ambientador Siete Yerbas, duplicando `hero-227.webp`; reemplazar por un banner del Spray Miorrelajante cuando exista foto de estudio)
7. `giro-07-ciclobacter.webp` (2000×682) → `/productos/ciclobacter`
