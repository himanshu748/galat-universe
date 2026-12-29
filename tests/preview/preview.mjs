import {readFileSync} from 'node:fs'
import {chromium,webkit,devices} from '@playwright/test'
import {expect as assertions} from '@playwright/test'
import jsQR from 'jsqr'
import {PNG} from 'pngjs'
import assert from 'node:assert/strict'
// Explicit opt-in. This creates short-lived test rooms on a live preview.
if(process.argv[2]!=='https://preview-wyu3--galat-universe.amplify.app')throw new Error('Use only the project preview')
if(!/^https:\/\/preview-[a-z0-9-]+--galat-universe\.amplify\.app$/.test(process.argv[2]||''))
  throw new Error('Pass the HTTPS preview origin from Amplify without a trailing slash.')
const expect=assertions.configure({timeout:18000})
const url=new URL('/classroom',process.argv[2]).href
const browsers=[]
import {mkdirSync} from 'node:fs'
mkdirSync('test-results',{recursive:true})
const errors=[]
const step=s=>console.log(new Date().toISOString().slice(11,19),s)
const op=(p,k)=>p.locator('[data-op="'+k+'"]').click()
const stage=(p,k)=>expect(p.locator('.notebook[data-stage]')).toHaveAttribute('data-stage',k)
const vote=async(p,k)=>{
  await p.locator('.idea.'+k).click()
  await op(p,'answer')
  await expect(p.locator('.insight')).toContainText(k.toUpperCase())
}
const noOverflow=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
const chrome=()=>chromium.launch({channel:'chrome'})
let h,a,b,done=false,created=false
try{
  browsers.push(await chrome())
  browsers.push(await chrome())
  browsers.push(await (process.env.CHROME_ONLY?chrome():webkit.launch()))
  h=await browsers[0].newPage({viewport:{width:1366,height:960},reducedMotion:'reduce'})
  a=await browsers[1].newPage({...devices['Pixel 7'],reducedMotion:'reduce'})
  b=await browsers[2].newPage({...devices['iPhone 14'],reducedMotion:'reduce'})
  for(const [i,p] of [h,a,b].entries()){
    p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(18000)
    p.on('response',async r=>{
      if(!r.url().endsWith('/api/classroom'))return
      const {op}=r.request().postDataJSON()
      const state=await r.json().catch(()=>({}))
      if(op!=='read'||(r.status()!==200&&r.status()!==410))step([i,op,r.status(),state.stage,state.error].join(' '))
      if(op==='create'&&state.host)created=true
      if(['vote','lobby'].includes(state.stage)&&state.before!=null)errors.push('Premature disclosure')
    })
  }
  const response=await h.goto(url,{waitUntil:'networkidle'})
  step('host '+response.status()+' '+new URL(h.url()).hostname)
  const [teacher]=JSON.parse(readFileSync(0,'utf8'))
  await h.locator('[data-auth=login]').click()
  await h.locator('[name=email]').fill(teacher.email)
  await h.locator('[name=password]').fill(teacher.password)
  await h.locator('[data-auth=submit]').click()
  await op(h,'create')
  await stage(h,'lobby')
  await h.locator('.qr').click()
  const png=PNG.sync.read(await h.locator('dialog>svg').screenshot())
  const invite=jsQR(new Uint8ClampedArray(png.data),png.width,png.height)?.data
  assert(invite&&invite.startsWith(url+'#join=')&&invite===await h.locator('.invite a').getAttribute('href'),'QR mismatch')
  step('decoded QR and matched public link')
  await Promise.all([a.goto(invite),b.goto(url,{waitUntil:'networkidle'})])
  await b.locator('input[aria-label=Invitation]').fill(invite)
  await b.locator('form:has(input[aria-label=Invitation]) button').click()
  await Promise.all([a,b].map(async p=>{await op(p,'join');await stage(p,'lobby')}))
  await expect(h.locator('dialog [role=status]')).toContainText('2 joined')
  await h.locator('.dismiss').click()
  await a.getByText('हिंदी',{exact:true}).click()
  await expect(h.locator('.count')).toContainText('2 joined')
  await op(h,'open')
  await Promise.all([stage(a,'vote'),stage(b,'vote')])
  await noOverflow(a);await noOverflow(b)
  await Promise.all([vote(a,'a'),vote(b,'b')])
  await expect(h.locator('.count')).toContainText('2 voted')
  await expect(h.locator('.galaxy')).toHaveCount(0)
  await h.reload()
  await stage(h,'vote')
  await op(h,'reveal')
  await expect(h.locator('.totals')).toContainText('A · 1')
  await h.locator('[data-trial=control]').click()
  await stage(b,'test')
  await expect(b.locator('.readings b')).toContainText('0.00')
  await a.context().setOffline(true)
  await expect(a.locator('.alert')).toBeVisible()
  await h.locator('[data-trial=split]').click()
  await expect(b.locator('.readings b')).toContainText('1.50')
  await a.context().setOffline(false)
  await expect(a.locator('.readings b')).toContainText('1.50')
  step('network recovery successful')
  await b.reload()
  await op(b,'join')
  await stage(b,'test')
  await expect(b.locator('.count')).toContainText('2 joined')
  await op(h,'revote')
  await Promise.all([stage(a,'revote'),stage(b,'revote')])
  await Promise.all([vote(a,'a'),vote(b,'a')])
  await expect(h.locator('.count')).toContainText('2 voted')
  await op(h,'finish')
  await Promise.all([stage(a,'results'),stage(b,'results')])
  await expect(h.locator('.insight')).toContainText('1 / 2')
  await noOverflow(a);await noOverflow(b)
  await h.screenshot({path:'test-results/preview-results.png',fullPage:true})
  await a.screenshot({path:'test-results/preview-results-hi.png',fullPage:true})
  await h.locator('[data-lab=drop]').click()
  await stage(a,'lobby')
  await expect(a.locator('h1')).toContainText('गेंद')
  await h.locator('[data-lab=glide]').click()
  await expect(b.locator('h1')).toContainText('puck')
  await h.getByText('End class',{exact:true}).click()
  await op(h,'close')
  await expect(b.locator('h1')).toContainText('dismissed')
  await expect(a.locator('h1')).toContainText('समाप्त')
  done=true
  assert.deepEqual(errors,[])
  step('PASS')
} catch(e){
  console.log(String(e).replace(/[\w-]{30,}/g,'[masked]').slice(0,850))
  for(const p of [h,a,b])if(p)console.log((await p.locator('h1,.alert').allTextContents()).join(' ').slice(0,250))
  process.exitCode=1
} finally {
  if(created&&!done&&h){
    const ok=await h.evaluate(async()=>{
      const room=location.hash.split('=')[1]
      if(!room)return false
      const send=async(op,ver)=>(await fetch('/api/classroom',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op,teacher:true,room,ver})})).json()
      const r=await send('read')
      return r.host&&(await send('close',r.revision)).closed
    }).catch(()=>false)
    step('cleanup '+ok)
  }
  if(h)await h.request.post(new URL(url).origin+'/api/teacher',{data:{op:'logout'},headers:{Origin:new URL(url).origin}}).catch(()=>{})
  await Promise.all(browsers.map(b=>b.close()))
}
