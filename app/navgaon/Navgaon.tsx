'use client'
import {useEffect,useRef,useState} from 'react'
import {gravitySettings,labs,lesson,type Lab} from '../../lib/labs'
import {mapLink,saveSetting,stamps,clearTown} from '../../lib/navgaon'
import {townMotion} from '../../lib/townMotion'
import Scientist,{Tara} from './Scientist'
import type {Controls,mount} from './engine'

function PaperMap({time,gravity}:{time:number,gravity:number}){
  const {cart,balls,puck}=townMotion(gravity,time)
  return <svg className="paperTown" aria-hidden="true" viewBox="0 0 800 480" preserveAspectRatio="none">
    <path fill="#7b9e64" d="M36 254 Q30 165 155 142L324 61Q414 21 560 112L731 197Q844 310 691 386L465 454Q292 480 101 365Z"/>
    <path fill="#c0d579" d="M36 230 Q30 141 155 118L324 37Q414 -3 560 88L731 173Q844 286 691 362L465 430Q292 456 101 341Z"/>
    <path d="M71 211Q333 188 458 244L737 233M411 138L453 342" stroke="#ffdc98" strokeWidth="32" fill="none"/>
    <path d="M111 323L470 421L722 338" stroke="#735440" strokeWidth="20" fill="none"/>
    <path d="M111 323L470 421L722 338" stroke="#e6c498" strokeWidth="10" strokeDasharray="4 6" fill="none"/>
    <g transform="translate(115 216)"><path d="M0 77V21H183V77" fill="#f4af57"/><path d="M-12 30L12 4H172L199 30Z" fill="#bf4b2a"/>
      {[12,48,112,147].map(x=><rect key={x} x={x} y="38" width="20" height="37" fill="#256267"/>)}
      <path d="M68 77V3L92 -19L115 3V77" fill="#fff0b7"/><circle cx="92" cy="14" r="12" fill="#243b3f"/>
      <circle cx={14+cart.a*60} cy={89-cart.height*57} r="8" fill="#cc3822"/>
      <rect x={cart.cart*60} y="99" width="34" height="12" fill="#004d53"/></g>
    <g transform="translate(282 82)"><rect width="194" height="78" fill="#da7451"/>
      {[0,177].map(x=><g key={x}><circle cx={x+10} cy="-5" r="18" fill="#e68142"/><rect x={x-6} y="-4" width="32" height="86" fill="#f8d795"/></g>)}
      {[40,80,120].map(x=><path key={x} d={'M'+x+' 78v-36a13 13 0 0 1 26 0v36'} fill="#7b413d"/>)}
      {[65,120].map(x=><circle key={x} cx={x} cy={112-balls.b*18} r="9" fill="#183c4c"/>)}</g>
    <g transform="translate(520 247)"><rect width="183" height="82" rx="26" fill="#65ae58"/><rect x="12" y="31" width="159" height="24" fill="#ffca81"/>
      <path d="M32 20v43M155 20v43" stroke="white" strokeWidth="5"/><circle cx={32+puck.a*30} cy="43" r="8" fill="#133d40"/></g>
    {[[95,173],[155,165],[232,146],[491,350],[505,138],[680,175],[562,166],[736,249],[343,320],[382,332]].map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}><rect width="8" height="28" fill="#603b22"/><circle r="24" fill={i%4?'#328866':'#e66965'}/><circle r="15" cx="-8" cy="-9" fill={i%4?'#78b850':'#fa9c73'}/></g>)}
  </svg>
}
type Props={hi:boolean,setting:number,go:(s:{lab:Lab,setting:number}|null)=>void}
const defaultAngle=.38
export default function Navgaon({hi,setting,go}:Props){
  const t=(en:string,hn:string)=>hi?hn:en
  const [quiz,challenge]=useState(false)
  const restore=useRef({setting,time:0,playing:false,focus:null as Lab|null})
  const [focus,choose]=useState<Lab|null>(null)
  const [flat,lowPower]=useState(false)
  const [failed,fail]=useState(false)
  const [loading,load]=useState(true)
  const [saved,save]=useState<Lab[]>(()=>stamps())
  const [seconds,setTime]=useState(.56)
  const [playing,play]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const canvas=useRef<HTMLCanvasElement>(null)
  const labels=useRef<HTMLDivElement>(null)
  const engine=useRef<ReturnType<typeof mount>|null>(null)
  const gravity=gravitySettings[setting]
  const ref=useRef<Controls>({focus:null,gravity,time:.56,angle:defaultAngle,zoom:1,playing,snap:true})
  const twoD=flat||failed
  useEffect(()=>{engine.current?.invalidate()},[hi])
  const clock=useRef(.56)
  const motion=townMotion(gravity,seconds)
  function select(lab:Lab|null){
    const s=ref.current
    s.angle=lab? .19:defaultAngle
    s.zoom=1;s.focus=lab
    engine.current?.reset()
    choose(lab)
  }
  function seek(sec:number){
    clock.current=sec;setTime(sec);ref.current.time=sec
    engine.current?.invalidate()
  }
  useEffect(()=>{
    if(twoD)return
    let dead=false
    load(true)
    import('./engine').then(({mount})=>{
      if(dead||!canvas.current||!labels.current)return
      const buttons=Array.from(labels.current.querySelectorAll('button'))
      engine.current=mount(canvas.current,ref.current,buttons,()=>fail(true),select)
      load(false)
    }).catch(()=>{if(!dead)fail(true)})
    return ()=>{dead=true;engine.current?.dispose();engine.current=null}
  },[twoD])
  useEffect(()=>{
    saveSetting(setting)
    ref.current.gravity=gravity
    engine.current?.invalidate()
  },[setting,gravity])
  useEffect(()=>{
    ref.current.playing=playing;engine.current?.invalidate()
    if(!playing)return
    let id=0,last=performance.now(),painted=last
    const frame=(now:number)=>{
      const advance=Math.min(.1,(now-last)/1000)*.52
      last=now
      if(!document.hidden){
        clock.current=(clock.current+advance)%2.38
        ref.current.time=Math.min(2,clock.current)
        if(now-painted>=60){setTime(ref.current.time);painted=now}
      }
      id=requestAnimationFrame(frame)
    }
    id=requestAnimationFrame(frame)
    return ()=>cancelAnimationFrame(id)
  },[playing])
  const values={cart:motion.airtime.toFixed(2)+' s',drop:motion.fall.toFixed(2)+' s',glide:'4.00 m'}
  const text={
    cart:t('Ball airtime','गेंद का उड़ान समय'),
    drop:t('Fall from 4.9 m','4.9 मी से गिरने का समय'),
    glide:t('Frictionless travel in 2 s','बिना घर्षण 2 से में दूरी')}
  const question={
    cart:t('When the cart brakes, what slows the ball?','ब्रेक लगाने पर गेंद को कौन धीमा करता है?'),
    drop:t('Will doubling one mass change which lands first?','एक का द्रव्यमान दोगुना हो तो पहले कौन गिरेगा?'),
    glide:t('Remove friction. How far does the puck go?','घर्षण हटाने पर गोटी कितनी दूर जाएगी?')}
  const prompt=focus?question[focus]:t('Pick a landmark. Solve its experiment to earn a stamp.','स्थान चुनें और प्रयोग पूरा करके मुहर पाएँ।')
  const rotate=(d:number)=>{ref.current.angle+=d;engine.current?.invalidate()}
  const zoom=(d:number)=>{ref.current.zoom=Math.max(.79,Math.min(1.72,ref.current.zoom+d));engine.current?.invalidate()}
  const reset=()=>select(null)
  const open=(lab:Lab)=>{saveSetting(setting,lab);go({lab,setting})}
  const jump=(settingIndex:number)=>{
    location.hash=mapLink(settingIndex)
    seek(.58)
  }
  function pose(level:number,sec:number,lab:Lab|null){
    play(false);seek(sec);select(lab)
    if(setting!==level)location.hash=mapLink(level)
  }
  function toggleQuiz(){
    if(quiz){
      const prior=restore.current
      pose(prior.setting,prior.time,prior.focus);play(prior.playing);challenge(false)
    }else{
      restore.current={setting,time:seconds,playing,focus};challenge(true);pose(0,1,null)
    }
  }
  return <div className="navgaon">
    <div className="tourTop"><button onClick={()=>go(null)}>← {t('Guided lesson','पहला पाठ')}</button>
    <button className="quizButton" aria-pressed={quiz} onClick={toggleQuiz}><Tara/>{quiz?t('End challenge','चुनौती बंद करें'):t('Gravity challenge','गुरुत्व चुनौती')}</button>
    <button data-flat onClick={()=>{lowPower(!twoD);fail(false)}}>{twoD?t('Try 3D','3D आज़माएँ'):t('Use 2D map','2D नक्शा')}</button></div>
    <div className="villageTitle">
      <div><div className="eyebrow">{t('GALAT UNIVERSE   /   FIELD TRIP','गलत यूनिवर्स   /   भ्रमण')}</div>
      <h1>{t('Welcome to Navgaon','नवगाँव में आपका स्वागत है')}</h1></div>
      <div className="villageStamps" aria-live="polite"><span aria-hidden="true">✦</span> {saved.length} / 3 {t('stamps','मुहरें')}</div>
    </div>
    <div className="navGrid">
      <section className="townView">
        <div className={'modelView'+(twoD?' flat':'')} data-sky={setting}>
          {twoD?<PaperMap time={seconds} gravity={gravity}/>:<canvas tabIndex={0} ref={canvas} aria-label={t('3D town. Drag or use arrows to orbit, plus or minus to zoom and Home to reset.','3D गाँव। तीर कुंजियों से घुमाएँ। प्लस या माइनस से ज़ूम, Home से रीसेट।')} onKeyDown={e=>{
            if(e.key==='ArrowLeft'||e.key==='ArrowRight')rotate(e.key==='ArrowLeft'?-.35:.35)
            else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?-.2:.2)
            else if(e.key==='Home')reset()
            else return
            e.preventDefault()
          }}/>}
          {!twoD&&loading&&<span className="modelLoader" role="status">{t('Building Navgaon…','नवगाँव बन रहा है…')}</span>}
          <div className="modelPins" key={String(twoD)} ref={labels} hidden={!!focus&&!twoD}>
            {labs.map((lab,i)=><button key={lab} data-pin={lab} disabled={!twoD&&loading} onClick={()=>select(lab)}>
              <b>{saved.includes(lab)?'✓':'0'+(i+1)}</b><span>{lab==='cart'?t('Station','स्टेशन'):lesson(lab,hi).name}</span>
            </button>)}
          </div>
          {quiz&&<span className="challengeG">{['1×','1.25×','1.5×'][setting]} g</span>}
          {!twoD&&<div className="orbitBar">
            <button aria-label={t('Rotate left','बाएँ घुमाएँ')} onClick={()=>rotate(-.45)}>↶</button>
            <button aria-label={t('Rotate right','दाएँ घुमाएँ')} onClick={()=>rotate(.45)}>↷</button>
            <button aria-label={t('Zoom out','छोटा करें')} onClick={()=>zoom(-.2)}>−</button>
            <button aria-label={t('Zoom in','बड़ा करें')} onClick={()=>zoom(.2)}>+</button>
            <button onClick={reset}>{t('Reset','रीसेट')}</button>
          </div>}
          {focus&&<div className="focusTitle"><button onClick={reset}>← {t('Town','गाँव')}</button><button data-enter={focus} onClick={()=>open(focus)}>{lesson(focus,hi).name} →</button></div>}
        </div>
        <section className="panel">
          <div className="timeline"><button className="play" onClick={()=>{if(!playing&&seconds===2)seek(0);play(!playing)}}>{playing?t('Ⅱ Pause','Ⅱ रोकें'):t('▶ Play','▶ देखें')}</button>
            <input type="range" min={0} max={2000} value={Math.round(seconds*1000)} aria-label={t('Town time','गाँव का समय')} onChange={e=>{play(false);seek(Number(e.target.value)/1000)}}/>
            <span>{seconds.toFixed(2)} s</span>
          </div>
          {focus&&<div className="mapReadings" data-readout={focus}>{focus==='cart'?<>
            <span>{t('Ball','गेंद')} <strong>{motion.cart.a.toFixed(2)} m</strong></span>
            <span>{t('Cart','ट्रॉली')} <strong>{motion.cart.cart.toFixed(2)} m</strong></span>
            <span>{t('Height','ऊँचाई')} <strong>{motion.cart.height.toFixed(2)} m</strong></span>
          </>:focus==='drop'?<>
            <span>1 kg · <strong>{motion.balls.b.toFixed(2)} m</strong></span>
            <span>2 kg · <strong>{motion.balls.b.toFixed(2)} m</strong></span>
            <span>{t('above ground','ज़मीन से ऊपर')}</span>
          </>:<>
            <span>{t('Speed','चाल')} <strong>2 m/s</strong></span>
            <span>{t('Distance','दूरी')} <strong>{motion.puck.a.toFixed(2)} m</strong></span>
          </>}</div>}
          <small>{failed?t('3D unavailable. All three labs work on this map.','3D नहीं चला। तीनों प्रयोग इस नक्शे पर उपलब्ध हैं।'):twoD?t('Choose a stop to enter a lab.','प्रयोग के लिए एक स्थान चुनें।'):t('Drag to rotate · Select a pin to zoom in · One clock runs all three tests.','घुमाने के लिए खींचें · पास जाने के लिए पिन चुनें · तीनों प्रयोग एक घड़ी से चलते हैं।')}</small>
        </section>
      </section>
      {quiz?<Scientist hi={hi} pose={pose} close={toggleQuiz}/>:<aside className="notebook townGuide">
        <div className="eyebrow">{t('WORLD SETTINGS','गाँव के नियम')}</div>
        <h2>{t('Town gravity','गाँव का गुरुत्व')}</h2>
        <div className="gravitySwitch">{gravitySettings.map((g,i)=><button data-gravity={i} key={g} aria-pressed={setting===i} onClick={()=>jump(i)}>{['1×','1.25×','1.5×'][i]}</button>)}</div>
        <p className="gNote">{gravity} m/s² · {setting===0?t('Earth gravity','पृथ्वी का गुरुत्व'):t('Stronger than Earth','पृथ्वी से अधिक')}</p>
        <div className="labRail">{labs.map((lab,i)=><button key={lab} data-spot={lab} onClick={()=>focus===lab?open(lab):select(lab)} aria-pressed={focus===lab}>
          <b>{saved.includes(lab)?'✓':'0'+(i+1)}</b>
          <span>{lesson(lab,hi).name}<small>{text[lab]}</small></span>
          <strong>{values[lab]}</strong>
        </button>)}</div>
        <p className="mapQuestion">{prompt}</p>
        <button className="primary" onClick={()=>open(focus??labs.find(x=>!saved.includes(x))??'cart')}>{focus?t('Enter lab','प्रयोग करें'):saved.length===3?t('Play again','फिर खेलें'):t('Next experiment','अगला प्रयोग')} →</button>
      </aside>}
    </div>
    <footer><span>{t('Simulations · Separate scales · Each test holds its final position','सिमुलेशन · अलग पैमाने · हर प्रयोग आखिरी स्थान पर रुकता है')}</span>
      <button onClick={()=>{challenge(false);clearTown();save([]);reset();jump(0)}}>{t('Clear town progress','गाँव की प्रगति मिटाएँ')} ↻</button>
    </footer>
  </div>
}
