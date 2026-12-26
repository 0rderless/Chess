const assets=["./", "./bp.svg", "./bn.svg", "./wn.svg", "./bk.svg", "./wb.svg", "./bq.svg", "./wr.svg", "./gpl.txt", "./icon.png?v=10", "./wk.svg", "./manifest.webmanifest?v=10", "./app.js?v=10", "./stockfish-17.1-lite-single-03e3232.wasm", "./stockfish-17.1-lite-single-03e3232.js", "./chess.txt", "./bb.svg", "./wq.svg", "./br.svg", "./wp.svg", "./chess.js", "./index.html"]
const base=self.registration.scope
const key='knightlens-v10:'+base
const addresses=new Set(assets.map(a=>new URL(a,base).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll([...addresses].map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 const keys=await caches.keys()
 for(const name of keys){
  if(name===key||!(name.startsWith("knightlens-v")||name.startsWith("lens-v")))continue
  const old=await caches.open(name)
  for(const req of await old.keys())if(req.url.startsWith(base))await old.delete(req)
 }
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||!req.url.startsWith(base))return
 const home=req.mode==='navigate'&&[base,new URL('index.html',base).href].includes(u.origin+u.pathname)
 if(!home&&!addresses.has(req.url))return
 event.respondWith((async()=>{
  const cache=await caches.open(key)
  const fallback=home?base:req.url
  if(!home&&/\.(wasm|svg|png)$/.test(u.pathname)){
   const asset=await cache.match(req)
   if(asset)return asset
  }
  try{return await fetch(req,{cache:'no-store'})}
  catch(err){const saved=await cache.match(fallback);if(saved)return saved;throw err}
 })())
})
