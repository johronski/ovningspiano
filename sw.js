// Appen fungerar utan nät. Noterna och markeringarna ligger inte här utan i webbläsarens egen lagring.
const PRE="ovningspiano-",CACHE=PRE+"41bfd154db",VRV=PRE+"verovio-6.5.0",FILES=["./", "manifest.webmanifest", "icons/192.png", "icons/512.png", "noter/an-die-freude-original.musicxml", "noter/manskenssonaten-original.musicxml", "fonts/alegreya-sans-400.woff2", "fonts/alegreya-sans-500.woff2", "fonts/alegreya-sans-700.woff2", "fonts/spectral-500.woff2"];
// flygelljudet är också stort: det hämtas i bakgrunden, ligger kvar när appen uppdateras och får inte stoppa installationen. Byt nummer om ljuden byts
const LJUD=PRE+"ljud-1",TONER=Array.from({length:30},(_,i)=>"ljud/"+(21+3*i)+".mp3");
const hamtaLjud=async()=>{const c=await caches.open(LJUD);await Promise.all(TONER.map(async f=>{if(!await c.match(f)){const s=await fetch(f);if(s.ok)await c.put(f,s)}}))};
addEventListener("install",e=>{skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>hamtaLjud().catch(()=>{})))});
addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PRE)&&k!==CACHE&&k!==VRV&&k!==LJUD)await caches.delete(k);await clients.claim()})()));
addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  if(r.mode==="navigate")e.respondWith((async()=>{const c=await caches.open(CACHE),old=await c.match("./");
    const net=fetch(r,{cache:"no-cache"}).then(async s=>{if(s.ok)await c.put("./",s.clone());return s});
    if(!old)return net;net.catch(()=>{});return Promise.race([net.then(s=>s.ok?s:old,()=>old),new Promise(k=>setTimeout(()=>k(old),2500))])})());
  // notritaren är stor: den hämtas första gången den behövs och ligger kvar när appen uppdateras
  else if(r.url.endsWith(".js")&&r.url.includes("/verovio/"))e.respondWith(caches.open(VRV).then(async c=>{const h=await c.match(r);if(h)return h;const s=await fetch(r);if(s.ok)await c.put(r,s.clone());return s}));
  else if(r.url.includes("/ljud/")&&r.url.endsWith(".mp3"))e.respondWith(caches.open(LJUD).then(async c=>{const h=await c.match(r);if(h)return h;const s=await fetch(r);if(s.status===200)await c.put(r,s.clone());return s}));
  else e.respondWith(caches.open(CACHE).then(async c=>(await c.match(r))||fetch(r)))});
