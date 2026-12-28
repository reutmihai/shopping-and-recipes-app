const C="cos-si-mese-3",POZE="poze-1",FILES=["/","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==POZE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=="GET"||u.pathname.startsWith("/api/"))return;
  const page=q.mode==="navigate",key=page?"/":q,poza=u.pathname.startsWith("/poze/"),store=poza?POZE:C;
  if(!page&&(poza||u.origin!==location.origin)){
    // poze si fonturi: intai copia de pe telefon
    e.respondWith(caches.match(key).then(old=>old||fetch(q).then(r=>{if(r.ok){const x=r.clone();e.waitUntil(caches.open(store).then(c=>c.put(key,x)))}return r})));return;
  }
  const net=fetch(q).then(async r=>{if(r.ok){const x=r.clone();await(await caches.open(store)).put(key,x)}return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await caches.match(key);if(!old)return net;
    // semnal slab in magazin: dupa 2,5 secunde deschide copia de pe telefon
    return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(r,2500,old))]);
  })());
});
