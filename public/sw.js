// Solo guarda recursos públicos estáticos. Nunca conserva HTML de sesiones.
const CACHE_NAME = 'balaria-public-v3'
const OFFLINE_URL = '/offline.html'
const PRECACHE_URLS = [
  OFFLINE_URL,
  '/balaria/pwa/icon-192-any.png',
  '/balaria/pwa/icon-512-any.png',
  '/balaria/logos/isotipo-principal.svg',
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name)))))
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate') return
  const url = new URL(event.request.url)
  if (url.origin !== self.location.origin) return
  // La red decide siempre el estado de sesión; offline muestra una página neutra.
  event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE_URL)))
})
