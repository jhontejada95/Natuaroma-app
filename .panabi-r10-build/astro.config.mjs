// Sitio conceptual NUBARIA at PANABI. Solo local: no publicar sin el "publica" de Jhon.
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'http://localhost:4321',
  output: 'static',
  trailingSlash: 'ignore',
  i18n: {
    locales: ['en', 'es'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: true },
  },
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  vite: { build: { cssMinify: true } },
});
