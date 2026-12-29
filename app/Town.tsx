'use client'
import {useState} from 'react'
import {clearTown,earn,mapLink,saveSetting} from '../lib/navgaon'
import LabBoard from './LabBoard'
import {gravitySettings,lesson,labs,type Lab,type Mode} from '../lib/labs'
type Seed={lab:Lab,setting:number}
export default function Town({hi,seed,go}:{hi:boolean,seed:Seed,go:(s:Seed|null)=>void}){
  const {lab,setting}=seed
  const t=(en:string,hn:string)=>hi?hn:en
  const info=lesson(lab,hi)
  const [mode,choose]=useState<Mode>('base')
  const [prediction,pick]=useState('')
  const [revised,answer]=useState('')
  const [copied,copy]=useState(false)
  const gravity=gravitySettings[setting]
  const done=revised===(lab==='drop'?'b':'a')
  const [showHint,hint]=useState(false)
  const digit=labs.indexOf(lab)
  function chooseLab(s:Seed){saveSetting(s.setting,s.lab);go(s)}
  async function share(){
    const link=location.protocol==="file:"?location.hash:location.href
    try{await navigator.clipboard.writeText(link);copy(true)}catch{window.prompt(t('Copy challenge','चुनौती कॉपी करें'),link)}
  }
  return <>
    <div className="tourTop"><button onClick={()=>go(null)}>← {t('Guided lesson','पहला पाठ')}</button>
      <a href={mapLink(setting)} className="mapReturn">{t('3D Navgaon','3D नवगाँव')} ↗</a>
      <button onClick={share}>{copied?t('Copied ✓','कॉपी हुआ ✓'):t('Copy challenge','चुनौती कॉपी करें')} ↗</button></div>
    <nav aria-label={t('Navgaon labs','नवगाँव प्रयोग')} className="stops">
      {labs.map((k,i)=><button key={k} aria-pressed={lab===k} onClick={()=>chooseLab({...seed,lab:k})}><span>0{i+1}</span>{lesson(k,hi).name}</button>)}
    </nav>
    <section className="intro"><div className="eyebrow">{t('NAVGAON   /   EXPERIMENT','नवगाँव   /   प्रयोग')} 0{digit+1}</div>
      <h1>{info.title}</h1><p>{info.base}</p></section>
    <div className="workspace">
      <div>
        <LabBoard lab={lab} mode={mode} hi={hi} gravity={gravity}/>
        <section className="gravity">
          <label>{t('Town gravity','गाँव का गुरुत्व')}
            <select value={setting} onChange={e=>chooseLab({lab,setting:Number(e.target.value)})}>
            {gravitySettings.map((g,i)=><option key={g} value={i}>{g} m/s² {i===0?t('· Earth','· पृथ्वी'):''}</option>)}</select>
          </label>
          <small>{lab==='glide'?t('This model sets slowdown directly. Changing gravity has no effect here.','इस मॉडल में मंदन तय है। गुरुत्व से यह नहीं बदलता।'):t('The same gravity applies at the station and in the courtyard. Changing it resets your test.','स्टेशन और आँगन में एक ही गुरुत्व है। बदलने पर प्रयोग फिर शुरू होगा।')}</small>
        </section>
      </div>
      <section className="notebook">
        <div className="eyebrow">{info.name}</div>
        <h2>{!prediction?t('Choose a rule','नियम चुनें'):mode!=='split'?t('Break the tie','अंतर खोजें'):done?t('A fair test!','सही प्रयोग!'):t('Which rule fits?','कौन सा नियम सही है?')}</h2>
        {prediction&&mode!=='split'&&<p>{t('Which change separates the two predictions?','कौन सा बदलाव दोनों अनुमानों को अलग करेगा?')}</p>}
        {(!prediction||mode==='split')&&!done&&<div className="choices">{(['a','b'] as const).map(k=>
          <button className={'idea '+k} key={k} aria-pressed={revised===k} onClick={()=>{if(prediction){answer(k);if(k===(lab==='drop'?'b':'a'))earn(lab)}else pick(k)}}><b>{k.toUpperCase()}</b><span>{info[k]}</span></button>)}</div>}
        {prediction&&mode!=='split'&&<div className="choices">{(['control','split'] as const).map(k=><button className="test" key={k} aria-pressed={mode===k} onClick={()=>choose(k)}>{info[k]} →</button>)}</div>}
        {mode==='control'&&<p role="status">{t('Both still fit. Try another change.','दोनों अभी भी मेल खाते हैं। दूसरा बदलाव करें।')}</p>}
        {prediction&&<small>{t('First choice','पहला मत')} · {prediction.toUpperCase()}</small>}
        {done?<><div className="insight">{info.rule}<br/><a className="mapReturn" href={mapLink(setting)}>{t('✓ Visit the map','✓ नक्शा देखें')}</a></div><button className="primary" onClick={()=>chooseLab({...seed,lab:labs[(digit+1)%3]})}>{t('Next stop','अगला पड़ाव')} →</button></>:
          (mode==='split'||prediction)&&<>{revised&&<p>{t('Think again.','फिर सोचें।')}</p>}
          {showHint||revised?<div className="insight">{info.hint}</div>:<button className="tip" onClick={()=>hint(true)}>{t('Ask for a clue','संकेत लें')}</button>}</>}
      </section>
    </div>
    <footer><button onClick={()=>{choose('base');pick('');answer('');hint(false)}}>{t('Restart experiment','प्रयोग दोहराएँ')} ↻</button>
      <button onClick={()=>{clearTown();go(null)}}>{t('Clear town settings','गाँव के बदलाव मिटाएँ')}</button></footer>
  </>
}
