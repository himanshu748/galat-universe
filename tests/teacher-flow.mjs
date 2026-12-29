// No external mail, credentials, or AWS calls. Run after npm run build.
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {spawn} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'
import {chromium,expect as assertions} from '@playwright/test'
import assert from 'node:assert/strict'
const expect=assertions.configure({timeout:12000})
const base='http://127.0.0.1:34768',url=base+'/classroom'
const sessions=new Map(), seen=[]
const secret=randomBytes(32).toString('hex')
const auth=createServer(async(req,res)=>{
  let text=''
  for await(const chunk of req)text+=chunk
  const data=JSON.parse(text||'{}')
  const send=(value,status=200)=>{res.writeHead(status,{'content-type':'application/json'});res.end(JSON.stringify(value))}
  const path=req.url.split('?')[0]
  const session=req.headers.cookie?.split('=')[1]
  seen.push(path)
  if(path==='/auth/sign-in/email'){
    const key=encodeURIComponent(randomBytes(18).toString('hex')+'.test+value')
    sessions.set(key,{id:data.email,name:'Teacher',email:data.email,emailVerified:data.email!=='pending@example.com',createdAt:new Date().toISOString()})
    res.setHeader('set-cookie',['__Host-amplifygen3.session_token=; Max-Age=0','amplifygen3.session_token='+key+'; Max-Age=3600; Path=/; HttpOnly'])
    return send({ok:true})
  }
  if(path==='/auth/get-session'){
    const user=sessions.get(session)
    if(!user)console.warn('Test session not recognized')
    return send(user?{user,session:{userId:user.id,id:'sample',expiresAt:new Date(Date.now()+3600000).toISOString()}}:null)
  }
  if(path==='/auth/sign-out'){sessions.delete(session);return send({success:true})}
  if(path==='/auth/sign-up/email'&&data.callbackURL===url)return send({ok:true})
  if(path==='/auth/request-password-reset'&&data.redirectTo===url)return send({ok:true})
  if(path==='/auth/reset-password'&&data.token==='sample-reset')return send({ok:true})
  send({code:'invalid'},400)
})
await new Promise(r=>auth.listen(34769,'127.0.0.1',r))
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','34768'],{
  env:{...process.env,AMPLIFY_BACKEND_URL:'',GU_LOCAL_CLASS:'1',GU_AUTH_FIXTURE:'1',GU_EXPIRY_KEY:secret},stdio:'inherit'})
let browser
const pass=randomBytes(20).toString('hex')
try{
  for(let i=0;i<60;i++){if((await fetch(url).catch(()=>null))?.ok)break;await delay(250)}
  browser=await chromium.launch({channel:'chrome'})
  const page=async(width=1280)=>browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'})
  const a=await page(),b=await page(390),c=await page(375),d=await page(360)
  const errors=[]
  for(const p of [a,b,c,d]){p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(13000)}
  const open=(p,op)=>p.locator('[data-auth='+op+']').click()
  const fill=async(p,email)=>{
    await p.locator('[name=email]').fill(email)
    await p.locator('[name=password]').fill(pass)
    await open(p,'submit')
  }
  const login=async(p,email)=>{
    await p.goto(url)
    await open(p,'login')
    await fill(p,email)
    await expect(p.locator('[data-op=create]')).toBeVisible()
  }
  mkdirSync('test-results/auth',{recursive:true})
  await a.goto(url)
  await open(a,'register')
  await a.screenshot({path:'test-results/auth/register.png'})
  await fill(a,'first@example.com')
  await expect(a.locator('.authNotice')).toContainText('inbox')
  await a.getByText('Forgot password?').click()
  await open(a,'submit')
  await expect(a.locator('.authNotice')).toContainText('reset link')
  await a.goto(url+'?token=sample-reset')
  await a.locator('[name=password]').fill(pass)
  await open(a,'submit')
  await expect(a.locator('.authNotice')).toContainText('saved')
  assert.equal(a.url(),url)
  const request=(p,op)=>p.request.post(base+'/api/classroom',{data:{op}})
  assert.equal((await request(a,'create')).status(),401)
  await fill(a,'pending@example.com')
  await expect(a.locator('.authDialog')).not.toBeVisible()
  assert.equal((await request(a,'create')).status(),401)
  await login(a,'first@example.com')
  const session=(await a.context().cookies()).find(c=>c.name.endsWith('session_token'))
  assert(session?.httpOnly)
  await a.locator('[data-op=create]').click()
  await expect(a.locator('[data-stage=lobby]')).toBeVisible()
  const host=a.url(),invite=await a.locator('.invite a').getAttribute('href')
  await d.goto(invite)
  await d.locator('[data-op=join]').click()
  await expect(d.locator('[data-stage=lobby]')).toBeVisible()
  await login(b,'first@example.com')
  await expect(b.locator('.resumeRoom')).toHaveCount(1)
  await b.screenshot({path:'test-results/auth/resume.png',fullPage:true})
  await b.locator('.resumeRoom').click()
  await b.locator('[data-op=open]').click()
  await expect(d.locator('[data-stage=vote]')).toBeVisible()
  await login(c,'second@example.com')
  await expect(c.locator('.resumeRoom')).toHaveCount(0)
  await c.goto(host)
  await expect(c.locator('.alert')).toBeVisible()
  await expect(c.locator('[data-op=reveal]')).toHaveCount(0)
  await a.goto(url)
  await a.locator('.logout').click()
  await expect(a.locator('[data-auth=login]')).toBeVisible()
  assert.equal((await request(a,'list')).status(),401)
  assert.equal((await a.request.post(base+'/api/maintenance/expire')).status(),403)
  const sweep=await a.request.post(base+'/api/maintenance/expire',{headers:{'x-gu-expiry':secret}})
  assert.equal((await sweep.json()).removed,0)
  await b.getByText('End class',{exact:true}).click()
  await b.locator('[data-op=close]').click()
  await expect(d.locator('h1')).toContainText('dismissed')
  await c.goto(url)
  await c.locator('.logout').click()
  await expect(c.locator('[data-auth=login]')).toBeVisible()
  await c.locator('[lang=hi]').click()
  await open(c,'login')
  await c.screenshot({path:'test-results/auth/hindi.png'})
  assert(await c.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  for(const action of ['sign-up/email','request-password-reset','reset-password','sign-out'])assert(seen.includes('/auth/'+action))
  assert.deepEqual(errors,[])
  console.log('PASS local teacher flows, signed-out and unverified guards, account isolation, anonymous guest, cross-browser resume, cleanup and logout')
}finally{
  await browser?.close()
  server.kill('SIGTERM')
  auth.closeAllConnections()
  auth.close()
}
