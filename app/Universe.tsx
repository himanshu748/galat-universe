'use client'
import {useEffect, useRef, useState, lazy, Suspense} from 'react'
import Scene from './Scene'
import Masthead from './Masthead'
import {ArrowRight,ArrowUpRight,RotateCcw,Play,Pause,MapPin,MoveHorizontal,Orbit,Maximize2,Minimize2,Box} from 'lucide-react'
import {preset,readSetting,mapLink} from '../lib/navgaon'
import {readWorld,type World} from '../lib/galat'
import Offline from './Offline'
import {worldSeed,type Lab} from '../lib/labs'
import {duration,sample,type Trial} from '../lib/physics'

// Each deploy removes the previous build's files. A page left open across one asks
// for a file that is gone, so load the new version once instead of failing.
function current<T>(part:Promise<T>):Promise<T>{
  return part.catch(error=>{
    let last=Date.now()
    try{
      last=Number(sessionStorage.getItem('galat.renewed'))
      sessionStorage.setItem('galat.renewed',String(Date.now()))
    }catch{/* Without storage a reload could repeat forever. */}
    if(!navigator.onLine||Date.now()-last<20000)throw error
    location.reload()
    return new Promise<T>(()=>{})
  })
}
const Town=lazy(()=>current(import('./Town')))
// Start the engine and the chosen interface together. The landing page and
// non-3D labs never request Three. The map handles failed imports locally.
const loadNavgaon=()=>import('./navgaon/Navgaon')
const loadGalat=()=>import('./galat/Galat')
function loadVillage<T>(view:()=>Promise<T>){
  const ui=view()
  void import('./navgaon/engine').catch(()=>{})
  return ui
}
if(typeof window!=='undefined'){
  if(preset(location.hash)!==null)void loadVillage(loadNavgaon).catch(()=>{})
  else if(readWorld(location.hash))void loadVillage(loadGalat).catch(()=>{})
}
const Navgaon=lazy(()=>current(loadVillage(loadNavgaon)))
const Galat=lazy(()=>current(loadVillage(loadGalat)))
const Reality=lazy(()=>current(import('./Reality')))
type Idea = 'a'|'b'
type Stage = 'predict'|'test'|'explain'|'apply'|'done'

export type WelcomeProps={hi:boolean,language:(hi:boolean)=>void}
export default function Universe({Welcome}:{Welcome?:React.ComponentType<WelcomeProps>}){
  const [landing,setLanding]=useState(!!Welcome)
  const [reality,showReality]=useState(false)
  const [galat,setGalat]=useState<World|null>(null)
  const [town,setTown]=useState<ReturnType<typeof worldSeed>>(null)
  function go(s:{lab:Lab,setting:number}|null){
    stop()
    location.hash=s?'v1-'+s.lab+'-'+s.setting:'lab'
  }
  const [map,setMap]=useState<number|null>(null)
  function openTown(){
    stop();location.hash=mapLink(readSetting())
  }
  const [onlineApp,setOnlineApp]=useState(false)
  const [hi,setHi]=useState(false)
  const [stage,setStage]=useState<Stage>('predict')
  const [choice,setChoice]=useState<Idea>()
  const [revision,setRevision]=useState<Idea>()
  const [transfer,setTransfer]=useState<number>()
  const [trial,setTrial]=useState<Trial>('cruise')
  const [progress,setProgress]=useState(1)
  const [playing,setPlaying]=useState(false)
  const [visited,setVisited]=useState<Trial[]>([])
  const animation=useRef(0)
  const t=(en:string,hn:string)=>hi?hn:en
  useEffect(()=>{
    setOnlineApp(location.protocol!=='file:'&&!document.documentElement.dataset.solo)
    try { setHi(localStorage.getItem('galat.lang')==='hi') } catch { /* Storage may be disabled for file URLs. */ }
    let previous:number|null=null
    let inGalat=false
    const changed=()=>{
      const odd=readWorld(location.hash)
      setGalat(odd)
      setLanding(!!Welcome && !location.hash)
      const current=preset(location.hash)
      setMap(current);showReality(location.hash==='#reality');setTown(worldSeed(location.hash))
      // Changing a law or a gravity preset keeps the reader's place on the page.
      if((previous===null||current===null)&&!(inGalat&&odd))window.scrollTo(0,0)
      inGalat=!!odd
      previous=current
    }
    changed()
    window.addEventListener('hashchange',changed)
    return ()=>{cancelAnimationFrame(animation.current);window.removeEventListener('hashchange',changed)}
  },[Welcome])
  useEffect(()=>{document.documentElement.lang=hi?'hi':'en'},[hi])
  const pickLanguage=(next:boolean)=>{
    setHi(next)
    try { localStorage.setItem('galat.lang',next?'hi':'en') } catch { /* The choice still works in memory. */ }
  }
  function stop(){cancelAnimationFrame(animation.current);setPlaying(false)}
  function play(k:Trial,from=0,after?:Stage){
    cancelAnimationFrame(animation.current)
    if(window.matchMedia('(max-width: 860px)').matches){
      document.querySelector('.board')?.scrollIntoView({block:'start'})
    }
    setTrial(k);setProgress(from);setPlaying(true)
    const finish=()=>{
      setPlaying(false);setProgress(1)
      setVisited(old=>old.includes(k)?old:[...old,k])
      if(after)setStage(after)
    }
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
    let start:number|undefined
    const frame=(now:number)=>{
      start??=now
      const p=from+(now-start)/(2300*duration(k))
      if(p>=1){finish();return}
      setProgress(p)
      animation.current=requestAnimationFrame(frame)
    }
    animation.current=requestAnimationFrame(frame)
  }
  function reset(){
    stop();setTrial('cruise');setStage('predict');setProgress(1)
    setVisited([]);setChoice(undefined);setRevision(undefined);setTransfer(undefined)
  }
  const current=sample(trial,progress*duration(trial))
  const unit=t('m','मी')
  const controls:Trial[]=['fast','high','brake']
  const labels:Record<Trial,string>={
    cruise:t('Steady cart','समान चाल'),fast:t('Start faster','तेज़ चलाएँ'),high:t('Toss higher','और ऊँचा उछालें'),brake:t('Hit the brakes','ब्रेक लगाएँ'),speedup:t('Accelerate','चाल बढ़ाएँ')
  }
  const info:Record<Trial,string>={
    cruise:t('The cart moves at 3 m/s. It tosses a ball straight up and catches it one second later.','ट्रॉली 3 मी/से की चाल से चल रही है। वह गेंद को सीधा ऊपर उछालती है और एक सेकंड बाद उसे पकड़ लेती है।'),
    fast:t('The cart travels at 5 m/s for the entire flight.','ट्रॉली पूरे समय 5 मी/से की चाल से चलती है।'),
    high:t('A higher toss keeps the ball in the air for 1.25 s. The cart stays at 3 m/s.','गेंद 1.25 सेकंड तक हवा में रहती है। ट्रॉली की चाल 3 मी/से रहती है।'),
    brake:t('The cart brakes 0.25 s after launch and comes to rest half a second later.','गेंद उछलने के 0.25 सेकंड बाद ब्रेक लगते हैं। आधे सेकंड में ट्रॉली रुक जाती है।'),
    speedup:t('The cart starts at 3 m/s and gains 2 m/s each second after release.','ट्रॉली 3 मी/से से शुरू होती है। गेंद उछलने के बाद उसकी चाल हर सेकंड 2 मी/से बढ़ती है।')
  }
  const ideas:Record<Idea,string>={a:t('The ball keeps the forward speed it had at launch.','गेंद की आगे की चाल उतनी ही रहती है जितनी उछलते समय थी।'),b:t('The ball follows the cart, even if the cart changes speed.','ट्रॉली की चाल बदलने पर भी गेंद उसके ठीक ऊपर रहती है।')}
  const step=stage==='predict'?1:stage==='test'?2:stage==='explain'?3:4
  const ready=progress===1&&!playing
  const separated=trial==='brake'&&ready
  const [expanded,expand]=useState(false)
  useEffect(()=>{
    if(!expanded)return
    const close=(e:KeyboardEvent)=>{if(e.key==='Escape')expand(false)}
    document.addEventListener('keydown',close)
    const others=Array.from(document.querySelectorAll<HTMLElement>('main > :not(.workspace),main > .workspace > .notebook'))
    others.forEach(el=>el.inert=true)
    return ()=>{document.removeEventListener('keydown',close);others.forEach(el=>el.inert=false)}
  },[expanded])
  useEffect(()=>{expand(false)},[map,town,reality,landing,galat])
  const ask=(rev:boolean)=><div className="choices">{(['a','b'] as Idea[]).map(k=>
    <button key={k} className={'idea '+k} aria-pressed={(rev?revision:choice)===k} onClick={()=>rev?setRevision(k):setChoice(k)}>
      <b>{k.toUpperCase()}</b><span>{ideas[k]}</span>
    </button>)}</div>
  if(landing&&Welcome)return <Welcome hi={hi} language={pickLanguage}/>
  return <main>
    {typeof document!=='undefined'&&document.documentElement.dataset.solo&&<div className="soloBadge">{t('Offline edition · Solo labs','ऑफ़लाइन संस्करण · एकल प्रयोग')}</div>}
    <Masthead hi={hi} language={pickLanguage} online={onlineApp} view={galat?'galat':map!==null||town?'map':reality?'reality':'lab'} home={()=>{if(galat||map!==null||town||reality)go(null);else window.scrollTo(0,0)}} openTown={openTown}/>
    <Suspense fallback={<p>{t('Loading lab…','प्रयोगशाला खुल रही है…')}</p>}>
    {galat?<Galat hi={hi} world={galat} online={onlineApp}/>:map!==null?<Navgaon hi={hi} setting={map} go={go}/>:reality?<Reality hi={hi}/>:town?<Town key={town.lab+town.setting} seed={town} hi={hi} go={go}/>:<>
    <section className="intro lead">
      <div className="eyebrow"><Orbit size={17}/>{t('Experiment 01','प्रयोग 01')} <em>/</em> {t('Motion','गति')}</div>
      <h1>{t('Two theories. ','दो अनुमान। ')}<span>{t('One catch.','एक नतीजा।')}<svg viewBox="0 0 260 16" preserveAspectRatio="none" aria-hidden="true"><path d="M2 13Q115 -9 257 8Q263 11 254 11Q140 4 6 16Z" fill="currentColor"/></svg></span></h1>
      <p>{t('Both theories explain the catch. Can you design a test that tells them apart?','दोनों अनुमान कैच को समझाते हैं। कौन सा प्रयोग इनका अंतर दिखाएगा?')}</p>
      <button className="restart" onClick={reset}><RotateCcw size={16}/>{t('Restart','फिर शुरू करें')}</button>
    </section>
    <div className="workspace lesson">
      <section className={'board simulator'+(expanded?' theater':'')} aria-label={t('Cart simulation','ट्रॉली सिमुलेशन')}>
        <div className="location"><MapPin size={15}/>{t('Navgaon Station','नवगाँव स्टेशन')}</div>
        <button className="enlarge" aria-pressed={expanded} aria-label={expanded?t('Exit large view','छोटा करें'):t('Enlarge simulation','बड़ा करें')} onClick={()=>expand(!expanded)}>{expanded?<Minimize2/>:<Maximize2/>}</button>
        <Scene trial={trial} progress={progress} hi={hi}/>
        <div className="panel">
          <div className="timeline">
            <button className="play" disabled={stage==='apply'} onClick={()=>playing?stop():play(trial,ready?0:progress)}>
              {playing?<Pause/>:ready?<RotateCcw/>:<Play/>}{playing?t('Pause','रोकें'):ready?t('Replay','फिर देखें'):t('Play','चलाएँ')}
            </button>
            <input disabled={stage==='apply'} aria-label={t('Flight time','उड़ान का समय')} type="range" style={{backgroundSize:progress*100+'% 100%'}} min={0} max={1000} value={Math.round(progress*1000)} onChange={e=>{stop();setProgress(Number(e.target.value)/1000)}}/>
            <span>{current.t.toFixed(2)} {t('s','से')}</span>
          </div>
          <div className="readings">
            <span><i className="dot"/>A <strong>{current.a.toFixed(2)} {unit}</strong></span>
            <span><i className="ring"/>B <strong>{current.b.toFixed(2)} {unit}</strong></span>
            <span><MoveHorizontal size={18}/>{t('Gap','अंतर')} <b>{current.gap.toFixed(2)} {unit}</b></span>
          </div>
          <p className="observation"><b>{labels[trial]}</b> {info[trial]}</p>
          {stage!=='predict'&&<div className="legend">{t('A keeps its launch velocity horizontally. B follows the cart.','A की क्षैतिज चाल वही रहती है। B ट्रॉली के साथ चलती है।')}</div>}

        </div>
      </section>
      <section className="notebook">
        <div className="steps"><span>{t('Step','चरण')} {step} {t('of','/')} 4 <em>·</em> {[t('Predict','अनुमान'),t('Test','प्रयोग'),t('Explain','समझें'),t('Apply','आज़माएँ')][step-1]}</span><div>{[1,2,3,4].map(i=><i key={i} className={i<=step?'on':''}/>)}</div></div>
        {stage==='predict'&&<>
          <h2>{t('Why does the ball land in the cart?','गेंद ट्रॉली में क्यों गिरती है?')}</h2>
          <p>{t('Choose a theory to test.','जाँचने के लिए एक अनुमान चुनें।')}</p>
          {ask(false)}
          <button className="primary" disabled={!choice} onClick={()=>{stop();setProgress(1);setStage('test')}}>{t('Test my theory','प्रयोग करें')} <ArrowRight size={20}/></button>
        </>}
        {stage==='test'&&<>
          <h2>{t('Change one thing','एक बदलाव चुनें')}</h2>
          <p>{t('Which experiment will make the two predictions disagree?','किस प्रयोग में दोनों अनुमानों के नतीजे अलग होंगे?')}</p>
          <div className="choices">{controls.map(k=><button key={k} className="test" aria-pressed={trial===k} onClick={()=>play(k)}>{labels[k]} <span>{visited.includes(k)?'✓':'→'}</span></button>)}</div>
          <p role="status">{ready&&trial!=='cruise'?(separated?t('A lands 1.5 m ahead of the cart. B lands in it. Now we can test which rule fits.','A ट्रॉली से 1.5 मी आगे गिरती है। B ट्रॉली में। अब दोनों नियमों को परख सकते हैं।'):t('Both still fit. What if the cart changes speed while the ball is in the air?','दोनों अभी भी मेल खाते हैं। अगर गेंद हवा में हो और ट्रॉली की चाल बदल जाए तो?')):''}</p>
          {separated&&<a className="rcInline" href="#reality">{t('Test against a video','वीडियो से जाँचें')} ↗</a>}
          {separated&&<button className="primary" onClick={()=>setStage('explain')}>{t('Compare the rules','नियमों को परखें')} →</button>}
        </>}
        {stage==='explain'&&<>
          <h2>{t('What slows the ball?','गेंद को क्या धीमा करता है?')}</h2>
          <p>{t('After release, the brakes act on the cart. Gravity pulls the ball down. Which rule fits these forces?','ब्रेक सिर्फ़ ट्रॉली पर लगते हैं। गुरुत्वाकर्षण गेंद को नीचे खींचता है। कौन सा नियम इन बलों से मेल खाता है?')}</p>
          {ask(true)}
          {revision==='b'&&<p role="status">{t('To follow the cart, the ball would need a backward force. It has lost contact. Try again.','गेंद को ट्रॉली के साथ रखने के लिए पीछे की ओर बल चाहिए। संपर्क टूट चुका है। फिर सोचें।')}</p>}
          {revision==='a'&&<><p role="status">{t('Yes. With no sideways force the ball keeps moving forward at 3 m/s.','सही। क्षैतिज बल के बिना गेंद 3 मी/से से आगे बढ़ती रहती है।')}</p>
          <button className="primary" onClick={()=>{stop();setTrial('speedup');setProgress(0);setStage('apply')}}>{t('Try a new situation','एक नई स्थिति आज़माएँ')} →</button></>}
        </>}
        {stage==='apply'&&<>
          <h2>{t('Now the cart speeds up','अब ट्रॉली तेज़ होती है')}</h2>
          <p>{t('The ball is in the air for one second. Where does it return to launch height?','गेंद एक सेकंड तक हवा में है। वह अपनी शुरुआती ऊँचाई पर कहाँ लौटेगी?')}</p>
          <div className="choices">{[t('Behind the cart','ट्रॉली के पीछे'),t('In the cart','ट्रॉली में'),t('Ahead of the cart','ट्रॉली के आगे')].map((answer,i)=><button key={i} className="test" aria-pressed={transfer===i} disabled={playing} onClick={()=>{setTransfer(i);play('speedup',0,'done')}}>{answer}<span>→</span></button>)}</div>
        </>}
        {stage==='done'&&<>
          <h2>{transfer===0?t('Exactly. Behind it!','बिल्कुल सही। पीछे!'):t('It lands behind','गेंद पीछे गिरती है')}</h2>
          <p>{t('The ball travels 3 metres while the cart covers 4. The forward force speeds up only the cart.','गेंद 3 मीटर आगे जाती है और ट्रॉली 4 मीटर। आगे की ओर लगने वाला बल केवल ट्रॉली को तेज़ करता है।')}</p>
          <div className="insight">{choice==='a'?t('Your first theory survived both tests.','आपका पहला अनुमान दोनों प्रयोगों में सही रहा।'):t('You revised your theory from B to A. The first catch alone could never settle it.','आपने अपना अनुमान B से A किया। केवल पहले कैच से फ़ैसला नहीं हो सकता था।')}</div>
          <button className="primary" onClick={reset}>{t('Start again','फिर से शुरू करें')} ↻</button>
        </>}
      </section>
    </div>
    <div className="modelNote">{t('Side view · Simulated paths · No air resistance','बगल से दृश्य · अनुमानित पथ · हवा का प्रतिरोध नहीं')}</div>
    <button className="townLink" onClick={openTown}><Box size={30}/><b>{t('Explore Navgaon','नवगाँव घूमें')}</b><span>{t('3 experiments · Shared gravity · Challenge a friend','3 प्रयोग · एक गुरुत्व · दोस्त को चुनौती दें')}</span><ArrowUpRight/></button>
    </>}
    </Suspense>
    {onlineApp&&<Offline hi={hi}/>}
  </main>
}
