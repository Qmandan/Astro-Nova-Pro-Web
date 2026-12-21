// The build inserts a content-addressed asset list. Each version remains coherent
// until its last client closes; an update never takes over a running chart.
const RELEASE = '__DL06C_RELEASE__';
const ASSETS = __DL06C_ASSETS__;
const scope = self.registration.scope;
const prefix = 'astro-nova-dl06c:' + scope + ':';
const cacheName = prefix + RELEASE;
const files = new Map(ASSETS.map(path => [new URL(path, scope).href, path]));
const entry = new URL('./index.html', scope).href;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      for (const path of ASSETS) {
        const url = new URL(path, scope).href;
        const response = await fetch(new Request(url, {cache:'reload', credentials:'same-origin'}));
        if (!response.ok || response.type === 'opaque') throw new Error('Missing release asset: '+path);
        await cache.put(url, response);
      }
    } catch (err) { await caches.delete(cacheName); throw err; }
  })());
});
self.addEventListener('message', event => {
  if(event.data?.type !== 'ANP_ACTIVATE_UPDATE') return;
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Scope-specific cleanup only. Never remove another preview or legacy PWA cache.
    for (const key of await caches.keys()) if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request=event.request, url=new URL(request.url);
  if(request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(scope)) return;
  // Exact paths, including runtime.html iframe navigation. Never substitute the
  // shell for a missing runtime; that would create a recursive iframe.
  url.search=''; url.hash='';
  const key=url.href===scope?entry:url.href;
  if(!files.has(key)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const hit=await cache.match(key);
    return hit || new Response('Release asset unavailable. Reconnect and reinstall the offline files.', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  })());
});
