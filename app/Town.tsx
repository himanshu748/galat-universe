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
    try{await navigator.clipboard.writeText(link);copy(true)}catch{window.prompt(t('Send to a friend','दोस्त को भेजें'),link)}
  }
  return <>
    <div className="tourTop"><button onClick={()=>go(null)}>← {t('Cart puzzle','ट्रॉली पहेली')}</button>
      <a href={mapLink(setting)} className="mapReturn">{t('3D village','3D गाँव')} ↗</a>
      <button onClick={share}>{copied?t('Copied ✓','कॉपी हुआ ✓'):t('Send to a friend','दोस्त को भेजें')} ↗</button></div>
    <nav aria-label={t('Navgaon labs','नवगाँव प्रयोग')} className="stops">
      {labs.map((k,i)=><button key={k} aria-pressed={lab===k} onClick={()=>chooseLab({...seed,lab:k})}><span>{i+1}</span>{lesson(k,hi).name}</button>)}
    </nav>
    <section className="intro"><div className="eyebrow">{t('EXPERIMENT','प्रयोग')} {digit+1} {t('OF','/')} 3</div>
      <h1>{info.title}</h1><p>{info.base}</p></section>
    <div className="workspace">
      <div>
        <LabBoard lab={lab} mode={mode} hi={hi} gravity={gravity}/>
        <section className="gravity">
          <label>{t('How strong is gravity?','गुरुत्व कितना हो?')}
            <select value={setting} onChange={e=>chooseLab({lab,setting:Number(e.target.value)})}>
            {gravitySettings.map((g,i)=><option key={g} value={i}>{[t('Normal (Earth)','सामान्य (पृथ्वी)'),t('Stronger','ज़्यादा'),t('Strongest','सबसे ज़्यादा')][i]}</option>)}</select>
          </label>
          <small>{lab==='glide'?t('Gravity changes nothing in this experiment.','इस प्रयोग में गुरुत्व से कुछ नहीं बदलता।'):t('Gravity is how hard the ground pulls things down. Changing it starts the test again.','गुरुत्व यानी ज़मीन चीज़ों को कितने ज़ोर से नीचे खींचती है। बदलने पर प्रयोग फिर शुरू होगा।')}</small>
        </section>
      </div>
      <section className="notebook">
        <div className="eyebrow">{info.name}</div>
        <h2>{!prediction?t('What is your guess?','आपका अंदाज़ा क्या है?'):mode!=='split'?t('Now test it','अब जाँचें'):done?t('You solved it!','आपने सुलझा लिया!'):t('Look again. Who is right?','फिर देखें। कौन सही है?')}</h2>
        {prediction&&mode!=='split'&&<p>{t('Right now A and B look the same. Change one thing so that only one of them can be right.','अभी A और B एक जैसे दिखते हैं। कुछ ऐसा बदलें कि दोनों में से एक ही सही हो सके।')}</p>}
        {(!prediction||mode==='split')&&!done&&<div className="choices">{(['a','b'] as const).map(k=>
          <button className={'idea '+k} key={k} aria-pressed={revised===k} onClick={()=>{if(prediction){answer(k);if(k===(lab==='drop'?'b':'a'))earn(lab)}else pick(k)}}><b>{k.toUpperCase()}</b><span>{info[k]}</span></button>)}</div>}
        {prediction&&mode!=='split'&&<div className="choices">{(['control','split'] as const).map(k=><button className="test" key={k} aria-pressed={mode===k} onClick={()=>choose(k)}>{info[k]} →</button>)}</div>}
        {mode==='control'&&<p role="status">{t('A and B still look the same. Try the other change.','A और B अब भी एक जैसे हैं। दूसरा बदलाव करें।')}</p>}
        {prediction&&<small>{t('Your first guess','आपका पहला अंदाज़ा')} · {prediction.toUpperCase()}</small>}
        {done?<><div className="insight">{info.rule}<br/><a className="mapReturn" href={mapLink(setting)}>{t('✓ Back to the village','✓ गाँव में लौटें')}</a></div><button className="primary" onClick={()=>chooseLab({...seed,lab:labs[(digit+1)%3]})}>{t('Next experiment','अगला प्रयोग')} →</button></>:
          (mode==='split'||prediction)&&<>{revised&&<p>{t('Not quite. Try again.','ऐसा नहीं है। फिर सोचें।')}</p>}
          {showHint||revised?<div className="insight">{info.hint}</div>:<button className="tip" onClick={()=>hint(true)}>{t('Give me a hint','संकेत दें')}</button>}</>}
      </section>
    </div>
    <footer><button onClick={()=>{choose('base');pick('');answer('');hint(false)}}>{t('Start this again','यह फिर से करें')} ↻</button>
      <button onClick={()=>{clearTown();go(null)}}>{t('Reset everything','सब मिटाएँ')}</button></footer>
  </>
}
