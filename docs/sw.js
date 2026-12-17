const CACHE_NAME = 'quranic-duas-library-v18'
const ASSET_RE = /\.(?:js|css|png|jpg|jpeg|webp|svg|ico|woff2?|ttf|otf|webmanifest|json)$/i
const BASE_URL = self.registration.scope
const PRECACHE = [
  'manifest-white-bold-noring.webmanifest',
  'icons/favicon-white-bold-noring.ico',
  'icons/apple-touch-white-bold-noring.png',
  'icons/icon-white-bold-noring-192.png',
  'icons/icon-white-bold-noring-512.png',
  'icons/icon-white-bold-noring-maskable-512.png',
  'data/duas.json',
  'data/quran-full.json',
  'data/shards/manifest.json',
]

function assetUrl(path) {
  return new URL(path, BASE_URL).toString()
}

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE.map(assetUrl))),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          return response
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match(assetUrl('index.html')))),
    )
    return
  }

  if (ASSET_RE.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then((response) => {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          return response
        })
      }),
    )
  }
})
