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
    cruise:t('Steady cart','एक जैसी चाल'),fast:t('Use a faster cart','ट्रॉली तेज़ चलाएँ'),high:t('Throw the ball higher','गेंद और ऊँची उछालें'),brake:t('Brake while the ball is in the air','गेंद हवा में हो तब ब्रेक लगाएँ'),speedup:t('Speed up','चाल बढ़ाएँ')
  }
  const info:Record<Trial,string>={
    cruise:t('The cart rolls along at one speed. It throws a ball straight up and catches it a second later.','ट्रॉली एक जैसी चाल से चलती है। वह गेंद को सीधा ऊपर उछालती है और एक सेकंड बाद पकड़ लेती है।'),
    fast:t('The cart rolls faster the whole time.','ट्रॉली पूरे समय तेज़ चलती है।'),
    high:t('The ball goes higher and stays in the air longer. The cart keeps its speed.','गेंद और ऊपर जाती है और ज़्यादा देर हवा में रहती है। ट्रॉली की चाल वही है।'),
    brake:t('The cart brakes soon after the throw and stops. The ball is still in the air.','उछालने के तुरंत बाद ट्रॉली ब्रेक लगाकर रुक जाती है। गेंद अभी हवा में है।'),
    speedup:t('After the throw, the cart goes faster and faster.','उछालने के बाद ट्रॉली तेज़ होती जाती है।')
  }
  const ideas:Record<Idea,string>={a:t('The ball keeps moving forward at the speed it had when it was thrown.','उछलते समय गेंद की जो आगे की चाल थी, वही बनी रहती है।'),b:t('The ball always stays above the cart, whatever the cart does.','ट्रॉली कुछ भी करे, गेंद हमेशा उसके ऊपर रहती है।')}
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
    {typeof document!=='undefined'&&document.documentElement.dataset.solo&&<div className="soloBadge">{t('Works without internet','बिना इंटरनेट चलता है')}</div>}
    <Masthead hi={hi} language={pickLanguage} online={onlineApp} view={galat?'galat':map!==null||town?'map':reality?'reality':'lab'} home={()=>{if(galat||map!==null||town||reality)go(null);else window.scrollTo(0,0)}} openTown={openTown}/>
    <Suspense fallback={<p>{t('Opening…','खुल रहा है…')}</p>}>
    {galat?<Galat hi={hi} world={galat} online={onlineApp}/>:map!==null?<Navgaon hi={hi} setting={map} go={go}/>:reality?<Reality hi={hi}/>:town?<Town key={town.lab+town.setting} seed={town} hi={hi} go={go}/>:<>
    <section className="intro lead">
      <div className="eyebrow"><Orbit size={17}/>{t('Cart puzzle','ट्रॉली पहेली')}</div>
      <h1>{t('Where will the ','गेंद कहाँ ')}<span>{t('ball land?','गिरेगी?')}<svg viewBox="0 0 260 16" preserveAspectRatio="none" aria-hidden="true"><path d="M2 13Q115 -9 257 8Q263 11 254 11Q140 4 6 16Z" fill="currentColor"/></svg></span></h1>
      <p>{t('A moving cart throws a ball straight up and catches it. Why does that work? Make a guess, then test it in four short steps.','चलती ट्रॉली गेंद को सीधा ऊपर उछालकर पकड़ लेती है। ऐसा क्यों होता है? अंदाज़ा लगाएँ, फिर चार छोटे चरणों में जाँचें।')}</p>
      <button className="restart" onClick={reset}><RotateCcw size={16}/>{t('Start again','फिर से शुरू करें')}</button>
    </section>
    <div className="workspace lesson">
      <section className={'board simulator'+(expanded?' theater':'')} aria-label={t('Cart experiment','ट्रॉली का प्रयोग')}>
        <div className="location"><MapPin size={15}/>{t('Navgaon Station','नवगाँव स्टेशन')}</div>
        <button className="enlarge" aria-pressed={expanded} aria-label={expanded?t('Exit large view','छोटा करें'):t('Make it bigger','बड़ा करें')} onClick={()=>expand(!expanded)}>{expanded?<Minimize2/>:<Maximize2/>}</button>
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
            <span><MoveHorizontal size={18}/>{t('Difference','अंतर')} <b>{current.gap.toFixed(2)} {unit}</b></span>
          </div>
          <p className="observation"><b>{labels[trial]}</b> {info[trial]}</p>
          {stage!=='predict'&&<div className="legend">{t('Blue A: the ball keeps its speed. Red B: the ball stays above the cart.','नीली A: गेंद अपनी चाल बनाए रखती है। लाल B: गेंद ट्रॉली के ऊपर रहती है।')}</div>}

        </div>
      </section>
      <section className="notebook">
        <div className="steps"><span>{t('Step','चरण')} {step} {t('of','/')} 4 <em>·</em> {[t('Guess','अंदाज़ा'),t('Test','प्रयोग'),t('Decide','फ़ैसला'),t('Try a new one','नया सवाल')][step-1]}</span><div>{[1,2,3,4].map(i=><i key={i} className={i<=step?'on':''}/>)}</div></div>
        {stage==='predict'&&<>
          <h2>{t('Why does the ball land back in the cart?','गेंद वापस ट्रॉली में क्यों गिरती है?')}</h2>
          <p>{t('Pick the reason you believe. It’s fine to be wrong.','जो कारण सही लगे, चुनें। ग़लत हो तो भी ठीक है।')}</p>
          {ask(false)}
          <button className="primary" disabled={!choice} onClick={()=>{stop();setProgress(1);setStage('test')}}>{t('Test my guess','मेरा अंदाज़ा जाँचें')} <ArrowRight size={20}/></button>
        </>}
        {stage==='test'&&<>
          <h2>{t('Now test it','अब जाँचें')}</h2>
          <p>{t('Right now A and B look the same. Try each change below. Which one pulls them apart?','अभी A और B एक जैसे दिखते हैं। नीचे के बदलाव आज़माएँ। किससे दोनों अलग होते हैं?')}</p>
          <div className="choices">{controls.map(k=><button key={k} className="test" aria-pressed={trial===k} onClick={()=>play(k)}>{labels[k]} <span>{visited.includes(k)?'✓':'→'}</span></button>)}</div>
          <p role="status">{ready&&trial!=='cruise'?(separated?t('Now they differ! If A is right, the ball lands 1.5 m ahead. If B is right, it lands in the cart.','अब दोनों अलग हैं! A सही है तो गेंद 1.5 मी आगे गिरेगी। B सही है तो ट्रॉली में।'):t('A and B still land in the same place. Try something that happens while the ball is in the air.','A और B अब भी एक ही जगह गिरते हैं। ऐसा बदलाव करें जो गेंद के हवा में रहते हो।')):''}</p>
          {separated&&<a className="rcInline" href="#reality">{t('See it in the video check','वीडियो में देखें')} ↗</a>}
          {separated&&<button className="primary" onClick={()=>setStage('explain')}>{t('Decide who is right','तय करें कौन सही है')} →</button>}
        </>}
        {stage==='explain'&&<>
          <h2>{t('So who is right?','तो कौन सही है?')}</h2>
          <p>{t('The brakes grab the cart. They don’t touch the ball, because it is in the air. So what does the ball do?','ब्रेक ट्रॉली को रोकते हैं। वे गेंद को छूते भी नहीं, क्योंकि वह हवा में है। तो गेंद क्या करेगी?')}</p>
          {ask(true)}
          {revision==='b'&&<p role="status">{t('For that, something would have to pull the ball back. Nothing is touching it. Try again.','इसके लिए किसी को गेंद को पीछे खींचना पड़ेगा। उसे कोई छू नहीं रहा। फिर सोचें।')}</p>}
          {revision==='a'&&<><p role="status">{t('Yes! Nothing slows the ball, so it keeps going forward and lands ahead of the cart.','हाँ! गेंद को कुछ नहीं रोकता, इसलिए वह आगे बढ़ती रहती है और ट्रॉली से आगे गिरती है।')}</p>
          <button className="primary" onClick={()=>{stop();setTrial('speedup');setProgress(0);setStage('apply')}}>{t('Try one more','एक और आज़माएँ')} →</button></>}
        </>}
        {stage==='apply'&&<>
          <h2>{t('Now the cart speeds up','अब ट्रॉली तेज़ होती है')}</h2>
          <p>{t('The ball is in the air. Where will it land this time?','गेंद हवा में है। इस बार वह कहाँ गिरेगी?')}</p>
          <div className="choices">{[t('Behind the cart','ट्रॉली के पीछे'),t('In the cart','ट्रॉली में'),t('Ahead of the cart','ट्रॉली के आगे')].map((answer,i)=><button key={i} className="test" aria-pressed={transfer===i} disabled={playing} onClick={()=>{setTransfer(i);play('speedup',0,'done')}}>{answer}<span>→</span></button>)}</div>
        </>}
        {stage==='done'&&<>
          <h2>{transfer===0?t('Yes, behind it!','हाँ, पीछे!'):t('It lands behind','गेंद पीछे गिरती है')}</h2>
          <p>{t('The cart went faster, but nothing pushed the ball. The ball went 3 metres and the cart went 4.','ट्रॉली तेज़ हुई, पर गेंद को किसी ने धक्का नहीं दिया। गेंद 3 मीटर गई और ट्रॉली 4 मीटर।')}</p>
          <div className="insight">{choice==='a'?t('Your first guess was right both times.','आपका पहला अंदाज़ा दोनों बार सही निकला।'):t('You changed your mind from B to A because of a test. That is how science works.','आपने जाँच देखकर अपनी राय B से A की। विज्ञान ऐसे ही चलता है।')}</div>
          <button className="primary" onClick={reset}>{t('Start again','फिर से शुरू करें')} ↻</button>
        </>}
      </section>
    </div>
    <div className="modelNote">{t('Computer model, seen from the side · No air to slow things down','कंप्यूटर मॉडल, बगल से · हवा का असर नहीं')}</div>
    <button className="townLink" onClick={openTown}><Box size={30}/><b>{t('Visit the 3D village','3D गाँव घूमें')}</b><span>{t('3 small experiments and a quiz','3 छोटे प्रयोग और एक क्विज़')}</span><ArrowUpRight/></button>
    </>}
    </Suspense>
    {onlineApp&&<Offline hi={hi}/>}
  </main>
}
