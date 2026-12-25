const CACHE='noctil-fp3-v2.1.1';
const ASSETS=['./','./index.html','./style.css','./questions.js','./app.js','./characters.js','./manifest.webmanifest','./icon.png','./icon-512.png'];
self.addEventListener('install', e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('noctil-fp3-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(async()=>{const cache=await caches.open(CACHE);return (await cache.match(e.request))||(e.request.mode==='navigate'?(await cache.match('./index.html')):undefined)||Response.error()}))});
