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
  await expect(page.locator('.notebook .idea.a')).toBeVisible()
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
  await page.locator('.mast .topNav a').first().click()
  await expect(page.locator('.townLink')).toBeVisible()
})
test('standalone HTML opens directly in the lab and needs no landing assets',async({page,context})=>{
  await context.setOffline(true)
  await page.goto(pathToFileURL(resolve('out/Galat-Universe.html')).href)
  await expect(page.locator('.notebook .idea.a')).toBeVisible()
  await page.locator('.logo').click()
  await expect(page.locator('.landing')).toHaveCount(0)
  await expect(page.locator('.townLink')).toBeVisible()
})
