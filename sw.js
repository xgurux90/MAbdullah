/* Service worker: caches the site so it opens offline once visited.
   The CACHE name is stamped by tools/stamp-assets.js on every build, so a new build replaces the old cache. */
const CACHE = 'mabdullah-ve75e6b67';
const SHELL = [
    './', 'index.html', 'ar.html', 'offline.html', 'favicon.svg', 'manifest.webmanifest',
    'css/index.css?v=4d7b6ac363', 'img/icons.svg?v=29512126ed', 'img/blueprint.svg',
    'img/portrait.webp', 'img/portrait.jpg', 'img/profile.jpg', 'img/cfps.png', 'img/pmp.png', 'img/sce.png',
    'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2',
    'fonts/barlow-condensed-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2', 'fonts/barlow-condensed-latin-800-normal.woff2',
    'fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2', 'fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2',
    'fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2', 'fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2',
];

self.addEventListener('install', (event) => {
    // 'reload' skips the browser's own cache, so a new build never stores an old copy
    const requests = SHELL.map((url) => new Request(url, { cache: 'reload' }));
    event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

const fetchAndStore = (event) => fetch(event.request).then((response) => {
    if (response.status === 200) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then((cache) => cache.put(event.request, copy)));
    }
    return response;
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== self.location.origin) return;

    // Fonts and files with a ?v= stamp never change under the same address: saved copy first
    if (url.searchParams.has('v') || url.pathname.includes('/fonts/')) {
        event.respondWith(caches.match(request).then((cached) => cached || fetchAndStore(event)));
        return;
    }

    // Pages, CV, photos and search index: the network first so updates show, the saved copy when offline.
    // ignoreSearch lets the installed app's "./?source=pwa" address find the saved home page.
    event.respondWith(
        fetchAndStore(event).catch(async () => {
            const cached = await caches.match(request, { ignoreSearch: true });
            if (cached) return cached;
            return request.mode === 'navigate' ? caches.match('offline.html') : Response.error();
        })
    );
});
