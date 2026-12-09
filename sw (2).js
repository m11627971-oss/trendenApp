/* trenden service worker: lets saved posts, photos, videos and sounds play with no signal.
   Host this file in the SAME folder as index.html, over https. */
const APP='trenden-app-v1',MEDIA='trenden-media-v1',MAXB=30e6;
const PRIVATE=/\/object\/(sign|authenticated)\//;
const isMedia=r=>!PRIVATE.test(r.url)&&(/\.(png|jpe?g|gif|webp|avif|mp4|webm|mov|m4a|mp3|ogg|wav|aac)(\?|$)/i.test(r.url)||r.url.includes('/storage/v1/object/public/')||['image','video','audio'].includes(r.destination));

self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>c.add(new Request(self.registration.scope,{cache:'reload'}))).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('trenden-')&&k!==APP&&k!==MEDIA)await caches.delete(k);await self.clients.claim();})());});

self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(APP).then(k=>k.put(r,c));return x;}).catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(await caches.match(self.registration.scope))));return;}
  if(/jsdelivr\.net$|cdnjs\.cloudflare\.com$|fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(swr(r));return;}
  if(isMedia(r))e.respondWith(media(r));
});

async function swr(r){const c=await caches.open(APP),m=await c.match(r);const n=fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone());return x;}).catch(()=>m);return m||n;}

async function media(r){
  const c=await caches.open(MEDIA),m=await c.match(r.url);
  if(m)return ranged(r,m);
  if(r.headers.get('range'))return fetch(r);
  try{const x=await fetch(new Request(r.url,{mode:'cors'}));if(x.ok&&+(x.headers.get('content-length')||0)<MAXB)c.put(r.url,x.clone());return x;}
  catch(e){return fetch(r);}
}

async function ranged(r,m){
  const h=r.headers.get('range');if(!h)return m;
  const b=await m.blob(),g=/bytes=(\d*)-(\d*)/.exec(h);if(!g)return m;
  let s=g[1]?+g[1]:0,e=g[2]?+g[2]:b.size-1;if(!g[1]&&g[2]){s=Math.max(0,b.size-(+g[2]));e=b.size-1;}
  e=Math.min(e,b.size-1);
  return new Response(b.slice(s,e+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':m.headers.get('content-type')||'video/mp4','Content-Range':`bytes ${s}-${e}/${b.size}`,'Content-Length':String(e-s+1),'Accept-Ranges':'bytes'}});
}

/* The page sends the media of its saved posts; keep exactly those, drop the rest */
self.addEventListener('message',e=>{const d=e.data||{};if(d.t==='sync')e.waitUntil(sync(d.urls||[]));});
async function sync(urls){
  const c=await caches.open(MEDIA),keep=new Set(urls);
  for(const k of await c.keys())if(!keep.has(k.url))await c.delete(k);
  for(const u of urls){if(await c.match(u))continue;try{const x=await fetch(new Request(u,{mode:'cors'}));if(x.ok&&+(x.headers.get('content-length')||0)<MAXB)await c.put(u,x);}catch(e){}}
}
