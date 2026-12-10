/* Service worker do Meu Ritmo: cache do shell da aplicação.
 * No build, o plugin vite/service-worker-precache.ts substitui os marcadores
 * abaixo pela lista de arquivos gerados e por uma versão de cache. */
const PRECACHE_URLS = self.__PRECACHE_URLS__ || ['./']
const CACHE_VERSION = self.__CACHE_VERSION__ || 'dev'
const CACHE_NAME = `meu-ritmo-shell-${CACHE_VERSION}`
const SHELL_URL = new URL('./', self.location).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('meu-ritmo-shell-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Navegação: rede primeiro, com o shell em cache como alternativa offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(SHELL_URL, copy))
          return response
        })
        .catch(() => caches.match(SHELL_URL)),
    )
    return
  }

  // Arquivos estáticos: cache primeiro, rede como alternativa.
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          }
          return response
        }),
    ),
  )
})
