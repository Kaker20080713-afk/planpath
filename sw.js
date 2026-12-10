// PlanPath: すぐ開いて、オフラインでも使えるようにする
// ・アプリ本体：保存してあるものをすぐ出し、裏で新しい版を取りにいく（次に開いたとき新しい版）
// ・文字の形（フォント）：一度取ったらずっと使う（中身が変わらないため）
const C='planpath-v34',FONT='planpath-fonts-v1';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./fac.txt'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==FONT).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const put=(name,req,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(name).then(c=>c.put(req,cp))}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONT).then(c=>c.match(r)).then(m=>m||fetch(r).then(res=>put(FONT,r,res))));return}
  if(u.origin!==location.origin)return;
  const nav=r.mode==='navigate',key=nav?'./index.html':r;
  const net=fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(key,cp))}return res});
  e.waitUntil(net.then(()=>{},()=>{}));
  e.respondWith(caches.match(key,{ignoreSearch:nav}).then(m=>m||net.catch(()=>caches.match('./index.html'))))});
