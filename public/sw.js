const NOMBRE_CACHE = 'leocontigo-publico-v1';

const RECURSOS_PUBLICOS = [
  '/offline.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-180.png',
  '/images/mascota-saludo.png',
  '/images/mascota-lectora.png'
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(NOMBRE_CACHE)
      .then((cache) => {
        return cache.addAll(RECURSOS_PUBLICOS);
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nombres) => {
        return Promise.all(
          nombres
            .filter((nombre) =>
              nombre.startsWith('leocontigo-publico-') &&
              nombre !== NOMBRE_CACHE
            )
            .map((nombre) => caches.delete(nombre))
        );
      })
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const solicitud = evento.request;
  const url = new URL(solicitud.url);

  if (solicitud.method !== 'GET') {
    return;
  }

  if (url.origin !== self.location.origin) {
    return;
  }

  if (url.pathname.startsWith('/api/')) {
    return;
  }

  if (solicitud.mode === 'navigate') {
    evento.respondWith(
      fetch(solicitud).catch(async () => {
        const cache = await caches.open(NOMBRE_CACHE);

        return (
          await cache.match('/offline.html')
        ) || Response.error();
      })
    );

    return;
  }

  if (
    url.search === '' &&
    RECURSOS_PUBLICOS.includes(url.pathname)
  ) {
    evento.respondWith(
      caches.open(NOMBRE_CACHE)
        .then(async (cache) => {
          const respuesta = await cache.match(solicitud);

          return respuesta || fetch(solicitud);
        })
    );
  }
});