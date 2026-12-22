const C='nurse-v12',F=['./','index.html','fx.js','q.js','app.js','manifest.json','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))).then(()=>self.skipWaiting()))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('nurse-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// ネットワーク優先(版番号の上げ忘れで更新が止まらない)。3秒たっても応答がなければ保存済みを返す。
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const same=new URL(e.request.url).origin===location.origin;
 const p=(same?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(r=>{if(same&&r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r});
 e.respondWith(Promise.race([p,new Promise((_,j)=>setTimeout(j,3000))]).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||p)))});
