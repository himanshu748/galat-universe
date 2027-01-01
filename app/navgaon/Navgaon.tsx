'use client'
import {useEffect,useRef,useState} from 'react'
import {gravitySettings,labs,lesson,type Lab} from '../../lib/labs'
import {mapLink,saveSetting,stamps,clearTown} from '../../lib/navgaon'
import {townMotion} from '../../lib/townMotion'
import Scientist,{Tara} from './Scientist'
import {usePlayback} from './usePlayback'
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
  const [playing,play]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const canvas=useRef<HTMLCanvasElement>(null)
  const labels=useRef<HTMLDivElement>(null)
  const engine=useRef<ReturnType<typeof mount>|null>(null)
  const gravity=gravitySettings[setting]
  const ref=useRef<Controls>({focus:null,gravity,time:.56,angle:defaultAngle,zoom:1,playing,snap:true})
  const twoD=flat||failed
  useEffect(()=>{engine.current?.invalidate()},[hi])
  const paper=twoD||loading
  const {view,seconds,seek}=usePlayback(ref,engine,playing,paper,.52,2.38)
  const motion=townMotion(gravity,seconds)
  function select(lab:Lab|null){
    const s=ref.current
    s.angle=lab? .19:defaultAngle
    s.zoom=1;s.focus=lab
    engine.current?.reset()
    choose(lab)
  }
  useEffect(()=>{
    if(twoD)return
    let dead=false
    load(true)
    import('./engine').then(({mount})=>{
      if(dead||!canvas.current||!labels.current)return
      const buttons=Array.from(labels.current.querySelectorAll('button'))
      engine.current=mount(canvas.current,ref.current,buttons,()=>fail(true),select,()=>load(false))
    }).catch(()=>{if(!dead)fail(true)})
    return ()=>{dead=true;engine.current?.dispose();engine.current=null}
  },[twoD])
  useEffect(()=>{
    saveSetting(setting)
    ref.current.gravity=gravity
    engine.current?.invalidate()
  },[setting,gravity])
  const values={cart:motion.airtime.toFixed(2)+' s',drop:motion.fall.toFixed(2)+' s',glide:'4.00 m'}
  const text={
    cart:t('Ball stays in the air for','गेंद हवा में रहती है'),
    drop:t('Two balls fall from a roof in','छत से दो गेंदें गिरने में'),
    glide:t('How far a puck slides in 2 seconds','2 सेकंड में गोटी कितनी फिसली')}
  const question={
    cart:t('A cart throws a ball and then brakes. Where does the ball land?','ट्रॉली गेंद उछालकर ब्रेक लगाती है। गेंद कहाँ गिरेगी?'),
    drop:t('If one ball is twice as heavy, does it land first?','एक गेंद दोगुनी भारी हो तो क्या वह पहले गिरेगी?'),
    glide:t('On perfectly smooth ground, does a puck ever stop?','एकदम चिकनी ज़मीन पर क्या गोटी कभी रुकेगी?')}
  const prompt=focus?question[focus]:t('Solve all three experiments.','तीनों प्रयोग सुलझाएँ।')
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
    <div className="tourTop"><button onClick={()=>go(null)}>← {t('Cart puzzle','ट्रॉली पहेली')}</button>
    <button className="quizButton" aria-pressed={quiz} onClick={toggleQuiz}><Tara/>{quiz?t('Stop the quiz','क्विज़ बंद करें'):t('Take the quiz','क्विज़ खेलें')}</button>
    <button data-flat onClick={()=>{load(twoD);lowPower(!twoD);fail(false)}}>{twoD?t('Try 3D','3D आज़माएँ'):t('Flat map','सादा नक्शा')}</button></div>
    <div className="villageTitle">
      <div><div className="eyebrow">{t('3D VILLAGE','3D गाँव')}</div>
      <h1>{t('Welcome to Navgaon','नवगाँव में आपका स्वागत है')}</h1>
      <p>{t('A tiny village with three experiments about falling and moving.','एक छोटा गाँव, जिसमें गिरने और चलने के तीन प्रयोग हैं।')}</p></div>
      <div className="villageStamps" aria-live="polite"><span aria-hidden="true">✦</span> {saved.length} / 3 {t('solved','सुलझे')}</div>
    </div>
    <div className="navGrid">
      <section className="townView">
        <div ref={view} className={'modelView'+(paper?' flat':'')} data-sky={setting}>
          {paper&&<PaperMap time={seconds} gravity={gravity}/>}
          {!twoD&&<canvas tabIndex={loading?-1:0} ref={canvas} aria-label={t('3D town. Drag or use arrows to orbit, plus or minus to zoom and Home to reset.','3D गाँव। तीर कुंजियों से घुमाएँ। प्लस या माइनस से ज़ूम, Home से रीसेट।')} onKeyDown={e=>{
            if(e.key==='ArrowLeft'||e.key==='ArrowRight')rotate(e.key==='ArrowLeft'?-.35:.35)
            else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?-.2:.2)
            else if(e.key==='Home')reset()
            else return
            e.preventDefault()
          }}/>}
          {!twoD&&loading&&<span className="modelLoader" role="status">{t('Building Navgaon…','नवगाँव बन रहा है…')}</span>}
          <div className="modelPins" key={String(twoD)} ref={labels} hidden={!!focus&&!paper}>
            {labs.map((lab,i)=><button key={lab} data-pin={lab} onClick={()=>select(lab)}>
              <b>{saved.includes(lab)?'✓':i+1}</b><span>{lab==='cart'?t('Station','स्टेशन'):lesson(lab,hi).name}</span>
            </button>)}
          </div>
          {quiz&&<span className="challengeG">{t('Gravity','गुरुत्व')} {['1×','1.25×','1.5×'][setting]}</span>}
          {!paper&&<div className="orbitBar">
            <button aria-label={t('Rotate left','बाएँ घुमाएँ')} onClick={()=>rotate(-.45)}>↶</button>
            <button aria-label={t('Rotate right','दाएँ घुमाएँ')} onClick={()=>rotate(.45)}>↷</button>
            <button aria-label={t('Zoom out','छोटा करें')} onClick={()=>zoom(-.2)}>−</button>
            <button aria-label={t('Zoom in','बड़ा करें')} onClick={()=>zoom(.2)}>+</button>
            <button onClick={reset}>{t('Reset','रीसेट')}</button>
          </div>}
          {focus&&<div className="focusTitle"><button onClick={reset}>← {t('Village','गाँव')}</button><button data-enter={focus} onClick={()=>open(focus)}>{lesson(focus,hi).name} →</button></div>}
        </div>
        <section className="panel">
          <div className="timeline"><button className="play" onClick={()=>{if(!playing&&seconds===2)seek(0);play(!playing)}}>{playing?t('Ⅱ Pause','Ⅱ रोकें'):t('▶ Play','▶ देखें')}</button>
            <input type="range" min={0} max={2000} value={Math.round(seconds*1000)} aria-label={t('Time','समय')} onChange={e=>{play(false);seek(Number(e.target.value)/1000)}}/>
            <span>{seconds.toFixed(2)} s</span>
          </div>
          {focus&&<div className="mapReadings" data-readout={focus}>{focus==='cart'?<>
            <span>{t('Ball','गेंद')} <strong>{motion.cart.a.toFixed(2)} m</strong></span>
            <span>{t('Cart','ट्रॉली')} <strong>{motion.cart.cart.toFixed(2)} m</strong></span>
            <span>{t('Height','ऊँचाई')} <strong>{motion.cart.height.toFixed(2)} m</strong></span>
          </>:focus==='drop'?<>
            <span>1 kg · <strong>{motion.balls.b.toFixed(2)} m</strong></span>
            <span>2 kg · <strong>{motion.balls.b.toFixed(2)} m</strong></span>
            <span>{t('above the ground','ज़मीन से ऊपर')}</span>
          </>:<>
            <span>{t('Speed','चाल')} <strong>2 m/s</strong></span>
            <span>{t('Distance','दूरी')} <strong>{motion.puck.a.toFixed(2)} m</strong></span>
          </>}</div>}
          <small>{failed?t('3D doesn’t work here. You can do all three experiments from this map.','यहाँ 3D नहीं चला। तीनों प्रयोग इस नक्शे से कर सकते हैं।'):paper?t('Tap a place to do its experiment.','प्रयोग करने के लिए कोई जगह चुनें।'):t('Drag to turn the village. Tap a place to get closer.','गाँव घुमाने के लिए खींचें। पास जाने के लिए कोई जगह चुनें।')}</small>
        </section>
      </section>
      {quiz?<Scientist hi={hi} pose={pose} close={toggleQuiz}/>:<aside className="notebook townGuide">
        <div className="eyebrow">{t('THREE EXPERIMENTS','तीन प्रयोग')}</div>
        <h2>{t('Pick a place to start','शुरू करने के लिए जगह चुनें')}</h2>
        <div className="labRail">{labs.map((lab,i)=><button key={lab} data-spot={lab} onClick={()=>focus===lab?open(lab):select(lab)} aria-pressed={focus===lab}>
          <b>{saved.includes(lab)?'✓':i+1}</b>
          <span>{lesson(lab,hi).name}<small>{text[lab]}</small></span>
          <strong>{values[lab]}</strong>
        </button>)}</div>
        <p className="mapQuestion">{prompt}</p>
        <button className="primary" onClick={()=>open(focus??labs.find(x=>!saved.includes(x))??'cart')}>{focus?t('Do this experiment','यह प्रयोग करें'):saved.length===3?t('Play again','फिर खेलें'):saved.length?t('Start the next experiment','अगला प्रयोग शुरू करें'):t('Start the first experiment','पहला प्रयोग शुरू करें')} →</button>
        <h3>{t('Change gravity','गुरुत्व बदलें')}</h3>
        <div className="gravitySwitch">{gravitySettings.map((g,i)=><button data-gravity={i} key={g} aria-pressed={setting===i} onClick={()=>jump(i)}>{[t('Normal','सामान्य'),t('Stronger','ज़्यादा'),t('Strongest','सबसे ज़्यादा')][i]}</button>)}</div>
        <p className="gNote">{setting===0?t('Normal, like on Earth','सामान्य, पृथ्वी जैसा'):t('Things are pulled down harder than on Earth','चीज़ें पृथ्वी से ज़्यादा ज़ोर से नीचे खिंचती हैं')}</p>
      </aside>}
    </div>
    <footer><span>{t('Computer models, not to the same scale','कंप्यूटर मॉडल, अलग-अलग पैमाने पर')}</span>
      <button onClick={()=>{challenge(false);clearTown();save([]);reset();jump(0)}}>{t('Start over','फिर से शुरू करें')} ↻</button>
    </footer>
  </div>
}
