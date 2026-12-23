// Opens from the saved copy, then refreshes that copy in the background for next time.
const C='gym-log-1',F=['./','manifest.webmanifest','icon-180.png','icon-192.png'];
const get=async(c,u)=>{const r=await fetch(u,{cache:'no-cache',credentials:'same-origin'});if(r.ok&&!r.redirected)await c.put(u,r.clone());return r};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(F.map(u=>get(c,u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/cdn-cgi/'))return;
  const key=e.request.mode==='navigate'?'./':e.request.url;
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(key);if(hit){e.waitUntil(get(c,key).catch(()=>{}));return hit}return fetch(e.request)}))});
