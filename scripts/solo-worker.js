// Only the self-contained lesson is cached. Classroom pages, API calls,
// camera files, object URLs and personalized content never enter this cache.
const prefix='galat-solo-'
const version=prefix+'__VERSION__'
const pack='/galat-offline.html'
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const response=await fetch(pack,{cache:'no-store'})
    if(!response.ok||!response.headers.get('Content-Type')?.includes('text/html'))throw Error('Lesson unavailable')
    const bytes=await response.clone().arrayBuffer()
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
    if(prefix+digest!==version)throw Error('Lesson version changed')
    const cache=await caches.open(version)
    await cache.put(pack,response)
    await self.skipWaiting()
  })())
})
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    await self.clients.claim()
    for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
  })())
})
self.addEventListener('fetch',event=>{
  const req=event.request
  const url=new URL(req.url)
  if(req.method!=='GET'||req.mode!=='navigate'||url.origin!==self.location.origin||url.pathname!=='/')return
  event.respondWith(fetch(req).catch(async()=>{
    const cached=await (await caches.open(version)).match(pack)
    return cached||Response.error()
  }))
})
