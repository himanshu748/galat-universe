'use client'
import {useState} from 'react'

export default function Offline({hi}:{hi:boolean}){
  const [status,change]=useState<'idle'|'busy'|'saved'|'error'>('idle')
  const t=(en:string,hn:string)=>hi?hn:en
  async function save(){
    change('busy')
    try{
      const reg=await navigator.serviceWorker.register('/galat-sw.js',{scope:'/',updateViaCache:'none'})
      const worker=reg.installing||reg.waiting||reg.active
      if(!worker)throw Error('No worker')
      await new Promise<void>((resolve,reject)=>{
        const timer=setTimeout(()=>{worker.removeEventListener('statechange',check);reject()},20000)
        function check(){
          if(worker!.state!=='activated'&&worker!.state!=='redundant')return
          clearTimeout(timer)
          worker!.removeEventListener('statechange',check)
          if(worker!.state==='activated')resolve()
          else reject()
        }
        worker.addEventListener('statechange',check)
        check()
      })
      if(!await caches.match('/galat-offline.html'))throw Error('Missing cache')
      change('saved')
    }catch{change('error')}
  }
  return <div className="soloSave">
    <button onClick={save} disabled={status==='busy'||status==='saved'}>{status==='saved'?t('Saved ✓','सहेजा गया ✓'):status==='busy'?t('Saving…','सहेज रहे हैं…'):t('Save solo labs offline','एकल प्रयोग ऑफ़लाइन सहेजें')}</button>
    <a href="/galat-offline.html" download="Galat-Universe.html">{t('Download HTML','HTML डाउनलोड करें')} ↓</a>
    {status==='saved'&&<small role="status">{t('Reopen this page offline for the solo labs and Reality Check. Live rooms need a connection.','ऑफ़लाइन एकल प्रयोग और वीडियो जाँच के लिए यही पेज खोलें। लाइव कक्षा के लिए कनेक्शन चाहिए।')}</small>}
    {status==='error'&&<small role="alert">{t('Offline storage unavailable. Download the HTML file instead.','ऑफ़लाइन संग्रह उपलब्ध नहीं है। HTML फ़ाइल डाउनलोड करें।')}</small>}
  </div>
}
