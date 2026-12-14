// The site no longer uses a service worker. No version of the site in git ever registered one,
// but if a browser somehow has the old cache-first worker, this replacement removes it and its
// caches so returning visitors always get the current site.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).then(() => self.registration.unregister())
))
