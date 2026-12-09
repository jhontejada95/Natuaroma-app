/* Balaria: red primero para documentos; caché solo para shell público y fuentes.
   Nunca almacena HTML de sesiones, Auth, API ni respuestas de error. */
const VERSION = 'balaria-v4'
const SHELL = `${VERSION}-shell`
const FONTS = `${VERSION}-fonts`
const OFFLINE = '/offline'
const SHELL_URLS = [
  '/app', '/wellness/demo', OFFLINE,
  '/balaria/pwa/icon-192-any.png', '/balaria/pwa/icon-512-any.png',
  '/balaria/pwa/icon-192-maskable.png', '/balaria/pwa/icon-512-maskable.png',
  '/balaria/pwa/apple-touch-icon.png',
  '/balaria/logos/isotipo-principal.svg', '/balaria/logos/isotipo-negativo.svg',
  '/balaria/logos/horizontal-negativo.svg', '/balaria/logos/logotipo-negativo.svg',
  '/balaria/patrones/estratos.svg', '/balaria/patrones/fluidez.svg',
  '/balaria/patrones/petalos.svg', '/balaria/patrones/vitalidad.svg',
]

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL)
    const assets = new Set()
    await Promise.all(SHELL_URLS.map(async (url) => {
      try {
        const response = await fetch(url, { cache: 'no-store' })
        if (response.ok) {
          if (['/app', '/wellness/demo', OFFLINE].includes(url)) {
            const html = await response.clone().text()
            for (const match of html.matchAll(/\/_next\/static\/[\w./%-]+/g)) {
              if (/\.(css|woff2?)(\?|$)/.test(match[0])) assets.add(match[0])
            }
          }
          await cache.put(url, response)
        }
      } catch { /* Una instalación sin red conserva lo que pueda. */ }
    }))
    await Promise.all([...assets].map(async (url) => {
      try { const response = await fetch(url); if (response.ok) await cache.put(url, response) } catch { /* Caché progresiva. */ }
    }))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter((name) => name.startsWith('balaria-') && ![SHELL, FONTS].includes(name)).map((name) => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    if (!(/^\/app\/?$/.test(url.pathname) || url.pathname.startsWith('/wellness') || url.pathname === OFFLINE)) return
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        if (response.ok && ['/app', '/wellness/demo', OFFLINE].includes(url.pathname)) {
          const cache = await caches.open(SHELL)
          await cache.put(url.pathname, response.clone())
        }
        return response // Con red, 4xx/5xx sigue siendo la respuesta real del servidor.
      } catch {
        const cache = await caches.open(SHELL)
        return (['/app', '/wellness/demo'].includes(url.pathname) && await cache.match(url.pathname))
          || await cache.match(OFFLINE)
          || Response.error()
      }
    })())
    return
  }

  if (SHELL_URLS.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL)
      return await cache.match(url.pathname) || fetch(request)
    })())
    return
  }

  if (url.pathname.startsWith('/_next/static/') && ['font', 'style', 'script'].includes(request.destination)) {
    event.respondWith((async () => {
      const client = event.clientId ? await self.clients.get(event.clientId) : null
      const clientPath = client ? new URL(client.url).pathname : ''
      if (!(clientPath === '/app' || clientPath.startsWith('/wellness') || clientPath === OFFLINE)) return fetch(request)
      const cache = await caches.open(request.destination === 'font' ? FONTS : SHELL)
      const cached = await cache.match(request)
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok) await cache.put(request, response.clone())
      return response
    })())
  }
})
