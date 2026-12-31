// Offline copy. The page is fetched fresh when online; other files come from the saved copy.
const C="carnival-0133a03a",F=["./","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","fonts/fredoka-500.woff2","fonts/fredoka-600.woff2","fonts/lilita-one.woff2"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("carnival-")&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
  if(e.request.mode==="navigate")e.respondWith(fetch(e.request).catch(()=>caches.match("./")));
  else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
