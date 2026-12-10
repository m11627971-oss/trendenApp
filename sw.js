/* trenden service worker: caches the app shell and media for offline mode */
var V='trenden-v1',SHELL=['./','./index.html'],MEDIA='trenden-media-v1';
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL);}).catch(function(){}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V&&k!==MEDIA;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('message',function(e){var d=e.data||{};if(d.t!=='sync')return;
 e.waitUntil(caches.open(MEDIA).then(function(c){return c.keys().then(function(old){var keep={};(d.urls||[]).forEach(function(u){keep[u]=1;});
  old.forEach(function(r){if(!keep[r.url])c.delete(r);});
  return Promise.all((d.urls||[]).map(function(u){return c.match(u).then(function(h){if(!h)return fetch(u,{mode:'no-cors'}).then(function(r){return c.put(u,r);}).catch(function(){});});}));});}));});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
 if(u.hostname.indexOf('supabase.co')>-1&&u.pathname.indexOf('/storage/')<0)return; /* never cache API/auth */
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(function(x){var y=x.clone();caches.open(V).then(function(c){c.put('./index.html',y);});return x;}).catch(function(){return caches.match('./index.html');}));return;}
 e.respondWith(caches.match(r).then(function(h){return h||fetch(r).then(function(x){if(u.origin===location.origin||/jsdelivr/.test(u.hostname)){var y=x.clone();caches.open(V).then(function(c){c.put(r,y);});}return x;}).catch(function(){return h;});}));});
