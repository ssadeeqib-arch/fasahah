const V='fasahah-v5', AC='fasahah-audio-1';
const SHELL=['./','index.html','data.json','dramas.json','audio.json','prompts.json','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==AC).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin&&/\/a\/[0-9a-f]+\.mp3$/.test(u.pathname)){
    // recorded audio never changes: cache first
    e.respondWith(caches.open(AC).then(c=>c.match(u.href).then(m=>m||fetch(u.href).then(res=>{if(res.ok)c.put(u.href,res.clone());return res}))));
  }else if(u.origin===location.origin){
    e.respondWith(fetch(u.href,{cache:'no-cache'}).then(res=>{const c=res.clone();if(res.ok)caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res})));
  }
});
