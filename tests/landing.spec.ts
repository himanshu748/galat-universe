import {test,expect} from '@playwright/test'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const base='http://127.0.0.1:34761/'
test('each landmark opens its experiment with saved gravity and the logo returns home',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('gu-town',JSON.stringify({setting:1})))
  await page.goto(base)
  for(const [index,id] of ['cart','glide','drop'].entries()){
    const pin=page.locator('.place.'+id)
    await expect(pin).toHaveAttribute('href','#v1-'+id+'-1')
    await page.locator('.heroLinks a').last().press('Tab')
    for(let i=0;i<index;i++)await page.keyboard.press('Tab')
    await expect(pin).toBeFocused()
    await expect(pin.locator('span')).toHaveCSS('opacity','1')
    await pin.press('Enter')
    await expect(page.locator('.gravity select')).toHaveValue('1')
    await expect(page.locator('.stops [aria-pressed=true]')).toContainText(
      {cart:'Station',drop:'Courtyard',glide:'Cricket Lane'}[id]!)
    await page.locator('.logo').click()
    await expect(page.locator('.landing')).toBeVisible()
  }
})
test('braking splits the predictions, the video lab returns to the lesson, and history works',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto(base)
  await page.locator('.trialButtons button').last().click()
  await expect(page.locator('.quickTest [role=status]')).toContainText('In flight')
  await expect(page.locator('.quickTest [role=status]')).toContainText('1.5 m')
  await expect(page.locator('.quickScene svg')).toContainText('1.5 m')
  await page.locator('.quickTest a').click()
  await expect(page.locator('.rcNotice')).toBeVisible()
  await page.locator('.tourTop a').click()
  await expect(page.locator('.townLink')).toBeVisible()
  await page.locator('.logo').click()
  await page.locator('.heroLinks a').first().click()
  await expect(page.locator('.lawbook')).toBeVisible()
  await page.goBack()
  await expect(page.locator('.landing')).toBeVisible()
})
test('English and Hindi fit small screens and the classroom retains the language',async({page})=>{
  await page.goto(base)
  for(const width of [320,375,768,1024,1440]){
    await page.setViewportSize({width,height:820})
    for(const lang of ['en','hi']){
      await page.locator('.languages button[lang='+lang+']').click()
      await expect(page.locator('html')).toHaveAttribute('lang',lang)
      expect(await page.evaluate(async()=>{
        await document.fonts.ready
        return document.documentElement.scrollWidth<=innerWidth&&
          Array.from(document.querySelectorAll('.place,.heroLinks a,.portal')).every(n=>{
            const r=n.getBoundingClientRect()
            return r.left>=0&&r.right<=innerWidth&&r.height>=42
          })
      })).toBe(true)
    }
  }
  await page.locator('.portal.room').click()
  await expect(page.locator('html')).toHaveAttribute('lang','hi')
  await expect(page.locator('.entryGrid')).toBeVisible()
  await page.locator('.mast .topNav a[href="/#lab"]').click()
  await expect(page.locator('.townLink')).toBeVisible()
})
test('a sentence on the home page becomes the law, and the phone menu opens and closes',async({page})=>{
  await page.setViewportSize({width:360,height:760})
  await page.goto(base)
  await expect(page.locator('.topNav')).toBeHidden()
  await page.locator('.menuButton').click()
  await expect(page.locator('.topNav')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.topNav')).toBeHidden()
  await page.locator('.sayIt input').fill('bhaari cheez pehle girti hai')
  await page.locator('.sayIt button').click()
  await expect(page).toHaveURL(/#galat-100$/)
  await expect(page.locator('.heard')).toContainText('That is now the law')
  await page.goBack()
  await page.locator('.sayIt input').fill('purple monkeys')
  await page.locator('.sayIt button').click()
  await expect(page.locator('.heard')).toContainText('can’t turn that into a law')
})
test('standalone HTML opens directly in the lab and needs no landing assets',async({page,context})=>{
  await context.setOffline(true)
  await page.goto(pathToFileURL(resolve('out/Galat-Universe.html')).href)
  await expect(page.locator('.notebook .idea.a')).toBeVisible()
  await page.locator('.logo').click()
  await expect(page.locator('.landing')).toHaveCount(0)
  await expect(page.locator('.townLink')).toBeVisible()
})

test('a first tap works before scripts arrive and survives hydration',async({browser})=>{
  const page=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true})
  await page.addInitScript(()=>localStorage.setItem('galat.lang','hi'))
  let release!:()=>void
  const gate=new Promise<void>(resolve=>{release=resolve})
  const errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',async route=>{
    if(route.request().resourceType()==='script')await gate
    await route.continue()
  })
  const menu=page.locator('.menuButton')
  const nav=page.locator('.topNav')
  try{
    await page.goto(base,{waitUntil:'commit'})
    await menu.tap()
    await expect(nav).toBeVisible()
    await expect(nav.locator('.villageEntry')).toHaveAttribute('href',/^#navgaon/)
    release()
    await expect(page.locator('html')).toHaveAttribute('lang','hi')
    await expect(nav).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(nav).toBeHidden()
    await expect(menu).toBeFocused()
    await menu.tap()
    await page.locator('.languages [lang=en]').tap()
    await expect(nav).toBeHidden()
    await menu.tap()
    await nav.locator('a[href="#galat"]').tap()
    await expect(page.locator('.lawbook')).toBeVisible()
    await expect(nav).toBeHidden()
    expect(errors).toEqual([])
  }finally{release();await page.close()}
})

test('phones load one small village and defer lower artwork until scrolling',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  const images:string[]=[]
  page.on('request',req=>{
    const path=new URL(req.url()).pathname
    if(path.endsWith('.webp'))images.push(path)
  })
  await page.goto(base)
  expect(images).toEqual(['/village-840.webp'])
  await page.locator('.portals').scrollIntoViewIfNeeded()
  await expect.poll(()=>images).toContain('/portals.webp')
  await page.locator('.quickScene').scrollIntoViewIfNeeded()
  await expect.poll(()=>images).toContain('/station.webp')
})

test('a page left open across a deploy picks up the new version by itself',async({page})=>{
  await page.goto(base)
  await page.waitForLoadState('networkidle')
  let gone=0
  await page.route('**/*.js',route=>{gone++;return route.fulfill({status:404,body:'Not Found'})})
  page.on('request',r=>{if(r.isNavigationRequest())void page.unroute('**/*.js')})
  await page.locator('.heroLinks a').first().click()
  await expect(page.locator('.lawbook')).toBeVisible()
  await expect(page).toHaveURL(/#galat-100$/)
  expect(gone).toBeGreaterThan(0)
})
