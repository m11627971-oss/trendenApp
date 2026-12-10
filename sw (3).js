var V='trenden-v1',MEDIA='trenden-media-v1';
var SHELL=['./','./index.html','./app.html','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){});}));}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V&&k!==MEDIA;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('message',function(e){var d=e.data||{};if(d.t==='sync'&&d.urls){e.waitUntil(caches.open(MEDIA).then(function(c){return Promise.all(d.urls.slice(0,60).map(function(u){return c.match(u).then(function(m){if(!m)return fetch(u,{mode:'no-cors'}).then(function(r){return c.put(u,r);}).catch(function(){});});}));}));}});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
 if(u.hostname.indexOf('supabase.co')>-1)return; /* never cache login, data or realtime */
 if(u.origin===location.origin){ /* app pages: network first, offline fallback */
  e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp);});return res;}).catch(function(){return caches.match(r).then(function(m){return m||caches.match('./app.html')||caches.match('./index.html');});}));return;}
 e.respondWith(caches.match(r).then(function(m){return m||fetch(r);}));});
