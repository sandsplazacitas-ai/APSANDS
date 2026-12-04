// Sands Plaza Spa: permite instalar la app y abrirla aunque falle el internet un momento.
const V="sps-v2";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin)return; // nunca guarda datos de Supabase
  if(/\/assets\/|\.(png|jpg|svg|woff2?)$/.test(u.pathname)){ // archivos fijos: abre al instante y se actualiza por detrás
    e.respondWith(caches.open(V).then(c=>c.match(r).then(h=>{const f=fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>h);return h||f})));return}
  e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(x=>x||caches.match("/"))));
});
