import {test,expect,type Page} from '@playwright/test'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFile} from 'node:fs/promises'

const url='http://127.0.0.1:34761/'
const offline=pathToFileURL(resolve('out/Galat-Universe.html')).href+'#reality'
const noOverflow=async(p:Page)=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()
test('from guided lesson to visible model check, control and Hindi replay',async({page},info)=>{
  await page.goto(url+'#lab')
  await page.locator('.homeLinks a').first().click()
  await expect(page.locator('.rcNotice')).toContainText('Simulated')
  await expect(page.locator('table')).toHaveCount(0)
  await page.locator('.rcNotes .primary').click()
  await expect(page.locator('[data-verdict]')).toHaveAttribute('data-verdict','a')
  await expect(page.locator('tbody tr')).toHaveCount(5)
  await noOverflow(page)
  await page.screenshot({path:info.outputPath('rc-brake.png'),fullPage:true})
  await page.locator('.rcTable summary').click()
  await page.locator('tbody button').first().click()
  await expect(page.locator('output')).toContainText('Frame 18 ')
  await page.locator('.rcBest').click()
  await expect(page.locator('output')).toContainText('Frame 42 ')
  await expect(page.locator('.rcGap')).toHaveAttribute('data-separated','true')
  await page.locator('.rcSources button').nth(1).click()
  await page.locator('.rcNotes .primary').click()
  await expect(page.locator('[data-verdict]')).toHaveAttribute('data-verdict','unclear')
  await page.setViewportSize({width:360,height:810})
  await page.locator('.languages button').last().click()
  await noOverflow(page)
  await page.screenshot({path:info.outputPath('rc-hi.png'),fullPage:true})
  await page.locator('.rc .tourTop a').click()
  await expect(page.locator('.townLink')).toBeVisible()
})
test('mark a synthetic MP4 file offline, compare and export without sending its contents',async({page},info)=>{
  const network:string[]=[]
  page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())})
  await page.goto(offline)
  await page.locator('input[type=file]').setInputFiles('tests/fixtures/practice.mp4')
  await expect(page.locator('video')).toBeVisible()
  await expect(page.locator('.rcSeek')).toHaveAttribute('max','42')
  const stage=page.locator('.rcOverlay')
  const mark=async(x:number,y:number)=>{
    await expect(page.locator('.rcStage')).toHaveClass(/marking/)
    await stage.scrollIntoViewIfNeeded()
    const box=(await stage.boundingBox())!
    await page.mouse.click(box.x+x*box.width/1120,box.y+y*box.height/560)
  }
  const seek=async(frame:number)=>{
    await page.locator('.rcSeek').evaluate((el,frame)=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(el,frame)
      el.dispatchEvent(new Event('input',{bubbles:true}))
    },frame)
    await expect(page.locator('output')).toContainText('Frame '+frame+' ')
    await expect(page.locator('.rcStage')).toHaveClass(/marking/)
    await expect.poll(()=>page.locator('video').evaluate(v=>(v as HTMLVideoElement).currentTime)).toBeCloseTo(frame/30,3)
  }
  await mark(60,490);await mark(260,490);await mark(90,403)
  await seek(12);await mark(330,403)
  await expect(page.locator('.rcSeek')).toBeDisabled()
  await mark(330,360)
  for(const [f,cx,x,y] of [[24,556.5,570,125],[30,616.5,690,125],[36,630,810,203],[42,630,930,360]]){
    await seek(f)
    if(f===36||f===42){
      await page.locator('[data-find]').click()
      await expect(page.getByText('Yes, use them',{exact:true})).toBeVisible()
      if(f===36){
        await page.getByText('Mark them myself',{exact:true}).click()
        await mark(cx,403);await mark(x,y)
      }else await page.getByText('Yes, use them',{exact:true}).click()
    }else{await mark(cx,403);await mark(x,y)}
  }
  await page.locator('.rcNotes .primary').click()
  await expect(page.locator('[data-verdict]')).toHaveAttribute('data-verdict','a')
  await page.screenshot({path:info.outputPath('rc-file.png'),fullPage:true})
  await page.locator('.rcTable summary').click()
  const [file]=await Promise.all([page.waitForEvent('download'),page.locator('.rcTable .scene-top button').click()])
  const raw=await readFile(await file.path(),'utf8')
  expect(raw).not.toContain('practice.mp4')
  const saved=JSON.parse(raw)
  expect(saved.source).toBe('local-video')
  expect(saved.rows.length).toBe(4)
  expect(saved.width).toBe(1120)
  expect(saved.rows[3].cart.assisted).toBe(true)
  expect(Math.abs(saved.rows[3].cart.x-630)).toBeLessThan(5)
  expect(Math.abs(saved.rows[3].seen.x-930)).toBeLessThan(5)
  expect(saved.velocity).toBeCloseTo(3,1)
  await page.locator('.rcRemove').click()
  await expect(page.locator('video')).toHaveCount(0)
  expect(network).toEqual([])
})
test('invalid media can be removed and the simulation restored',async({page})=>{
  await page.goto(offline)
  await page.locator('input[type=file]').setInputFiles({name:'bad.webm',mimeType:'video/webm',buffer:Buffer.from('broken')})
  await expect(page.getByRole('alert')).toBeVisible()
  await page.locator('.rcRemove').click()
  await expect(page.locator('.rcNotice')).toContainText('Simulated')
})
test('save offline edition, disconnect completely and revisit the video check link',async({page,context})=>{
  await page.goto(url+'#reality')
  await page.locator('.soloSave button').click()
  await expect(page.locator('.soloSave [role=status]')).toBeVisible({timeout:15000})
  const keys=await page.evaluate(async()=>Promise.all((await caches.keys()).map(async name=>(await(await caches.open(name)).keys()).map(r=>new URL(r.url).pathname))))
  expect(keys.flat()).toEqual(['/galat-offline.html'])
  await context.setOffline(true)
  await page.reload({waitUntil:'domcontentloaded'})
  await expect(page.locator('.soloBadge')).toBeVisible()
  await page.locator('.rcNotes .primary').click()
  await expect(page.locator('[data-verdict]')).toHaveAttribute('data-verdict','a')
  await page.locator('.tourTop a').click()
  await expect(page.locator('a[href="/classroom"]')).toHaveCount(0)
  await expect(page.locator('.townLink')).toBeVisible()
})
