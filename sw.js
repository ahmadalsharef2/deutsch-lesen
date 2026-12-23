/* Offline first. The app always starts from the copy on the device and never waits for the network;
   newer files and missing recordings are fetched in the background whenever there is a connection. */
const APPC="dl-app",MEDIA="dl-media",BASE=self.registration.scope,
APP=["index.html","texts.js","texts2.js","vocab.js","rel.js","small.js","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png","apple-touch-icon.png",
"fonts/literata-latin.woff2","fonts/literata-latin-ext.woff2","fonts/plex-latin.woff2","fonts/plex-latin-ext.woff2","fonts/plex-ar-arabic-400.woff2","fonts/plex-ar-arabic-500.woff2"];
const tell=m=>self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>cs.forEach(c=>c.postMessage(m)));
const once=f=>{let p=null;return()=>p||(p=f().catch(()=>{}).finally(()=>{p=null}))};

self.addEventListener("install",e=>{e.waitUntil(caches.open(APPC).then(c=>c.addAll(APP.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
/* Remove only this app's old caches: other pages on the same address keep theirs. A phone that still has the old
   version shows its old stored page on this start: load the new one in its place, and start saving recordings at once. */
self.addEventListener("activate",e=>{e.waitUntil((async()=>{const old=(await caches.keys()).filter(k=>/^dl-v\d+$/.test(k));
await Promise.all(old.map(k=>caches.delete(k)));await self.clients.claim();
if(old.length)(await self.clients.matchAll({type:"window"})).forEach(c=>{try{c.navigate(c.url).catch(()=>{})}catch(x){}});
sync()})())});

/* Newer app files: fetch all, replace the stored copy only if all arrived and something changed, then tell the page. */
const same=(a,b)=>{if(a.byteLength!==b.byteLength)return false;const x=new Uint8Array(a),y=new Uint8Array(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false;return true};
const refresh=once(async()=>{const c=await caches.open(APPC);
const got=await Promise.all(APP.map(async u=>{const res=await fetch(u,{cache:"no-cache"});if(!res.ok)throw 0;return[u,res,await res.clone().arrayBuffer()]}));
let changed=false;for(const[u,,buf]of got){const old=await c.match(u);if(!old||!same(await old.arrayBuffer(),buf)){changed=true;break}}
if(!changed)return;await Promise.all(got.map(([u,res])=>c.put(u,res)));await tell({type:"updated"})});

/* Recordings: audio/list.json names every file with its size. "saved" remembers what is on the device, so a recording
   that was made again is fetched again. Paragraphs come first, then single words. */
const LIST=BASE+"audio/list.json",SAVED=LIST+"?saved";
const sync=once(async()=>{const c=await caches.open(MEDIA);let list,online=true;
try{const res=await fetch(LIST,{cache:"no-cache"});if(!res.ok)throw 0;list=await res.clone().json();await c.put(LIST,res)}
catch(e){online=false;const res=await c.match(LIST);if(!res)return;list=await res.json()}
const want=Array.isArray(list)?Object.fromEntries(list.map(n=>[n,0])):list,names=Object.keys(want),keys=await c.keys();
const sv=await c.match(SAVED);let saved=sv?await sv.json():null;
if(!saved){saved={};keys.forEach(k=>{const n=k.url.slice(BASE.length+6);if(n in want)saved[n]=want[n]})}
const todo=names.filter(n=>saved[n]!==want[n]);let failed=0,i=0;
const state=active=>tell({type:"audio",done:names.length-todo.length+i-failed,total:names.length,failed,active});
const keep=()=>c.put(SAVED,new Response(JSON.stringify(saved),{headers:{"Content-Type":"application/json"}}));
if(!online||!todo.length){if(!sv)await keep();return state(false)}
await Promise.all(keys.filter(k=>k.url.endsWith(".mp3")&&!(k.url.slice(BASE.length+6) in want)).map(k=>c.delete(k)));
await state(true);
const worker=async()=>{while(i<todo.length){const n=todo[i++];
try{const res=await fetch(BASE+"audio/"+n,{cache:"no-store"});if(res.status!==200)throw 0;await c.put(BASE+"audio/"+n,res);saved[n]=want[n]}catch(e){failed++}
if(i%150===0){await keep();state(true)}}};
await Promise.all(Array.from({length:32},worker));await keep();await state(false)});

self.addEventListener("message",e=>{if(e.data==="sync")e.waitUntil(Promise.all([refresh(),sync()]))});

/* Audio players ask for byte ranges (Safari insists): store the whole file, answer ranges from it. */
async function audio(r){const c=await caches.open(MEDIA);let res=await c.match(r.url,{ignoreVary:true});
if(!res){res=await fetch(r.url);if(res.status!==200)return res;await c.put(r.url,res.clone())}
const m=/bytes=(\d*)-(\d*)/.exec(r.headers.get("range")||"");if(!m)return res;
const buf=await res.arrayBuffer(),n=buf.byteLength,a=m[1]?+m[1]:Math.max(0,n-+m[2]),b=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;
return new Response(buf.slice(a,b+1),{status:206,headers:{"Content-Type":"audio/mpeg","Content-Range":`bytes ${a}-${b}/${n}`,"Content-Length":String(b-a+1),"Accept-Ranges":"bytes"}})}

self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
if(u.pathname.endsWith(".mp3")){e.respondWith(audio(r));return}
if(u.pathname.includes("/audio/"))return;
/* app files: the stored copy, at once; the network only for what is not stored */
const p=u.origin+u.pathname,key=p===BASE||p===BASE+"index.html"?"index.html":r;
e.respondWith(caches.open(APPC).then(c=>c.match(key,{ignoreSearch:true})).then(hit=>hit||fetch(r)))});
