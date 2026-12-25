const assets=["./", "./bp.svg", "./bn.svg", "./wn.svg", "./bk.svg", "./wb.svg", "./bq.svg", "./wr.svg", "./gpl.txt", "./icon.png", "./wk.svg", "./manifest.webmanifest", "./app.js","./gemini.js", "./stockfish-17.1-lite-single-03e3232.wasm", "./stockfish-17.1-lite-single-03e3232.js", "./chess.txt", "./bb.svg", "./wq.svg", "./br.svg", "./wp.svg", "./chess.js", "./index.html"]
const key='lens-v6'
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(u.origin===location.origin&&assets.some(a=>new URL(a,self.registration.scope).href===u.href))e.respondWith(fetch(e.request).catch(()=>caches.open(key).then(c=>c.match(e.request))))})
