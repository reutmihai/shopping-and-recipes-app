const C="cos-si-mese-2",FILES=["/","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const q=e.request;if(q.method!=="GET")return;
  const page=q.mode==="navigate",key=page?"/":q;
  const net=fetch(q).then(async r=>{if(r.ok||r.type==="opaque"){const x=r.clone();await(await caches.open(C)).put(key,x)}return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await caches.match(key);if(!old)return net;
    if(!page)return old;
    // semnal slab in magazin: dupa 2,5 secunde deschide copia de pe telefon
    return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(r,2500,old))]);
  })());
});
