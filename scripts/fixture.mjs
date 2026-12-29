// Construct a silent test clip from the original practice illustration.
// Uses a local Chrome browser plus ffmpeg. This is never physical evidence.
import {chromium} from '@playwright/test'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
const browser=await chromium.launch({channel:process.env.PW_CHANNEL||'chrome'})
try{
  const page=await browser.newPage()
  await page.goto(pathToFileURL(resolve('out/Galat-Universe.html')).href+'#reality')
  await page.locator('.rcEdit button').last().click({timeout:5000})
  const data=await page.locator('.rcOverlay').evaluate(async svg=>{
    const canvas=document.createElement('canvas')
    canvas.width=1120;canvas.height=560
    const ctx=canvas.getContext('2d')
    const track=document.querySelector('.rcSeek')
    const images=[]
    for(let i=0;i<=42;i++){
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(track,i)
      track.dispatchEvent(new Event('input',{bubbles:true}))
      await new Promise(resolve=>requestAnimationFrame(resolve))
      const image=new Image()
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
      await image.decode()
      ctx.drawImage(image,0,0,1120,560)
      ctx.font='bold 18px monospace'
      ctx.fillStyle='#79442c'
      ctx.fillText('SYNTHETIC PRACTICE   /   F'+i,398,63)
      images.push(canvas.toDataURL().split(',')[1])
    }
    return images
  })
  const file='tests/fixtures/practice.mp4'
  mkdirSync('tests/fixtures',{recursive:true})
  const run=spawnSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-g','5','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',file],{input:Buffer.concat(data.map(x=>Buffer.from(x,'base64')))})
  if(run.status!==0)throw run.error||Error(String(run.stderr))
  console.log(file)
}finally{await browser.close()}
