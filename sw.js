/* Offline cache. App files are stored on install; the page copies all recordings into "dl-media" (see saveAudio). */
const V="dl-v6",APP=["./","index.html","texts.js","texts2.js","vocab.js","rel.js","small.js","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(APP.map(u=>new Request(u,{cache:"no-cache"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="dl-media").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});

/* Audio players ask for byte ranges (Safari insists): store the whole file, answer ranges from it. */
async function audio(r){const c=await caches.open("dl-media");let res=await c.match(r.url,{ignoreVary:true});
if(!res){res=await fetch(r.url);if(res.status!==200)return res;await c.put(r.url,res.clone())}
const m=/bytes=(\d*)-(\d*)/.exec(r.headers.get("range")||"");if(!m)return res;
const buf=await res.arrayBuffer(),n=buf.byteLength,a=m[1]?+m[1]:Math.max(0,n-+m[2]),b=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;
return new Response(buf.slice(a,b+1),{status:206,headers:{"Content-Type":"audio/mpeg","Content-Range":`bytes ${a}-${b}/${n}`,"Content-Length":String(b-a+1),"Accept-Ranges":"bytes"}})}

self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
if(u.origin===location.origin&&u.pathname.endsWith(".mp3")){e.respondWith(audio(r));return}
if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open("dl-media").then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}))));return}
if(u.origin!==location.origin||u.pathname.includes("/audio/"))return;
/* app files: newest from the network, cached copy when offline */
e.respondWith(caches.open(V).then(c=>fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>c.match(r,{ignoreSearch:true}).then(hit=>hit||Response.error()))))});
