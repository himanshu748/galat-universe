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
    <button onClick={save} disabled={status==='busy'||status==='saved'}>{status==='saved'?t('Saved ✓','सहेजा गया ✓'):status==='busy'?t('Saving…','सहेज रहे हैं…'):t('Save for use without internet','बिना इंटरनेट के लिए सहेजें')}</button>
    <a href="/galat-offline.html" download="Galat-Universe.html">{t('Download as one file','एक फ़ाइल में डाउनलोड करें')} ↓</a>
    {status==='saved'&&<small role="status">{t('Now this page opens without internet too. Only live classes need a connection.','अब यह पेज बिना इंटरनेट भी खुलेगा। कनेक्शन सिर्फ़ लाइव कक्षा के लिए चाहिए।')}</small>}
    {status==='error'&&<small role="alert">{t('Couldn’t save it here. Download the file instead.','यहाँ नहीं सहेज पाए। फ़ाइल डाउनलोड करें।')}</small>}
  </div>
}
