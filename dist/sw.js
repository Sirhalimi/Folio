
const key='folio-1798455962552'
oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(["./","./192.png","./512.png","./index.html","./logo.svg","./manifest.webmanifest","./assets/index-DHY86xBo.js","./assets/index-DdNSqATE.css","./assets/vazirmatn-arabic-wght-normal-Cafbb7Zc.woff2"])).then(()=>skipWaiting()))
onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('folio-')&&k!==key).map(k=>caches.delete(k)))).then(()=>clients.claim()))
onfetch=e=>e.respondWith(caches.open(key).then(c=>c.match(e.request,{ignoreSearch:true,ignoreVary:true})).then(r=>r||fetch(e.request)))
