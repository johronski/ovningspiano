// Appen fungerar utan nät. Noterna och markeringarna ligger inte här utan i webbläsarens egen lagring.
const PRE="ovningspiano-",CACHE=PRE+"8bd64baa31",VRV=PRE+"verovio-6.5.0",FILES=["./", "manifest.webmanifest", "icons/192.png", "icons/512.png", "noter/an-die-freude-original.musicxml", "noter/manskenssonaten-original.musicxml", "fonts/alegreya-sans-400.woff2", "fonts/alegreya-sans-500.woff2", "fonts/alegreya-sans-700.woff2", "fonts/spectral-500.woff2"];
addEventListener("install",e=>{skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))))});
addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PRE)&&k!==CACHE&&k!==VRV)await caches.delete(k);await clients.claim()})()));
addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  if(r.mode==="navigate")e.respondWith((async()=>{const c=await caches.open(CACHE),old=await c.match("./");
    const net=fetch(r,{cache:"no-cache"}).then(async s=>{if(s.ok)await c.put("./",s.clone());return s});
    if(!old)return net;net.catch(()=>{});return Promise.race([net.then(s=>s.ok?s:old,()=>old),new Promise(k=>setTimeout(()=>k(old),2500))])})());
  // notritaren är stor: den hämtas första gången den behövs och ligger kvar när appen uppdateras
  else if(r.url.endsWith(".js")&&r.url.includes("/verovio/"))e.respondWith(caches.open(VRV).then(async c=>{const h=await c.match(r);if(h)return h;const s=await fetch(r);if(s.ok)await c.put(r,s.clone());return s}));
  else e.respondWith(caches.open(CACHE).then(async c=>(await c.match(r))||fetch(r)))});
