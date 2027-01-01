'use client'
import {useEffect,useRef,useState} from 'react'
import {ArrowDown,ArrowRight,Check,Download,Link2,Pause,Play,Quote,RotateCcw,ShieldQuestion} from 'lucide-react'
import {beliefs,count,g,hear,ours,place,spoken,worldLink,worldMotion,type Belief,type World} from '../../lib/galat'
import {usePlayback} from '../navgaon/usePlayback'
import type {Controls,mount} from '../navgaon/engine'
import {frontPage,idea,paperImage,paperLine,paperName} from './stories'

type Tally={law:Belief,kept:number,changed:number}
type Motion=ReturnType<typeof worldMotion>

/** Side view for devices without WebGL. It uses the same numbers as the 3D village. */
function Diagram({m,world,view}:{m:Motion,world:World,view:string}){
  const dot=(x:number,y:number,odd:boolean)=><circle cx={x} cy={y} r="11" fill={odd?'#f65a24':'none'} stroke={odd?'#fff':'#236af0'} strokeWidth="4"/>
  return <svg className="galatFlat" viewBox={view} aria-hidden="true">
    <path d="M30 130H690M30 420H690M30 285H690" stroke="#ffffff90" strokeWidth="3"/>
    <rect x={60+m.cart*150-30} y="112" width="60" height="17" rx="5" fill="#233248"/>
    {world.carry&&dot(60+m.ball.real*150,100-m.height*58,false)}{dot(60+m.ball.odd*150,100-m.height*58,true)}
    {dot(270,272-m.one.odd*24,true)}{world.heavy&&dot(430,272-m.two.real*24,false)}{dot(430,272-m.two.odd*24,true)}
    {world.fade&&dot(60+m.puck.real*145,407,false)}{dot(60+m.puck.odd*145,407,true)}
  </svg>
}

export default function Galat({hi,world,online}:{hi:boolean,world:World,online:boolean}){
  const t=(en:string,hn:string)=>hi?hn:en
  const total=count(world)
  // With no idea yet the question comes first on a phone. After that, the village does.
  const [start]=useState(()=>!count(world)&&!spoken.text)
  const [focus,look]=useState<Belief|null>(()=>beliefs.find(b=>world[b])??null)
  const [sentence,write]=useState('')
  const [reply,answer]=useState('')
  const [playing,play]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [failed,fail]=useState(false)
  const [loading,load]=useState(true)
  const [note,say]=useState('')
  const [photo,print]=useState('')
  const [noStill,dropStill]=useState(false)
  const [atlas,setAtlas]=useState<Tally[]>()
  const [verdicts,decide]=useState<Partial<Record<Belief,'kept'|'changed'>>>({})
  const canvas=useRef<HTMLCanvasElement>(null)
  const engine=useRef<ReturnType<typeof mount>|null>(null)
  const ref=useRef<Controls>({focus:focus&&place[focus],gravity:g,time:.55,angle:.38,zoom:focus?1.16:1,playing,snap:true,world})
  const {view,seconds,seek}=usePlayback(ref,engine,playing,failed,.55,2.5)
  const m=worldMotion(world,seconds)
  const go=(next:World)=>{history.replaceState(null,'',worldLink(next));window.dispatchEvent(new HashChangeEvent('hashchange'))}

  useEffect(()=>{
    if(failed)return
    let dead=false
    import('../navgaon/engine').then(({mount})=>{
      if(dead||!canvas.current)return
      engine.current=mount(canvas.current,ref.current,[],()=>fail(true),lab=>show(beliefs.find(b=>place[b]===lab)!))
      load(false)
    }).catch(()=>{if(!dead)fail(true)})
    return ()=>{dead=true;engine.current?.dispose();engine.current=null}
  },[failed])
  const star=beliefs.find(b=>world[b])??null
  /* Without WebGL, a picture taken in the 3D village stands behind the working diagram. */
  const stills=failed&&online&&!noStill
  const still=(name:Belief|null)=>stills?`/still-${name??'village'}.webp`:''
  const press=failed?still(star):photo
  useEffect(()=>{
    ref.current.world=world
    if(loading||failed)return
    try{print(engine.current?.photo(world,star&&place[star],{heavy:.5,carry:.52,fade:1}[star??'heavy'])??'')}catch{print('')}
  },[world,star,loading,failed])
  useEffect(()=>{
    if(!online)return
    fetch('/api/atlas').then(r=>r.ok?r.json():null).then(d=>{if(Array.isArray(d?.laws))setAtlas(d.laws)}).catch(()=>{})
  },[online])
  useEffect(()=>{
    if(!spoken.text)return
    const text=spoken.text
    spoken.text='';write(text);listen(text)
  },[])

  function show(b:Belief|null){
    look(b)
    Object.assign(ref.current,{focus:b&&place[b],angle:b?.19:.38,zoom:b?1.16:1})
    engine.current?.reset()
  }
  function set(b:Belief,on:boolean){
    const next={...world,[b]:on}
    show(on?b:beliefs.find(k=>next[k])??null)
    if(playing)seek(0)
    go(next)
    if(on&&matchMedia('(max-width: 860px)').matches)view.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  }
  function listen(text=sentence){
    const heard=hear(text)
    if(!heard){answer(t('Sorry, I can’t turn that into a law. Tap the closest idea below.','माफ़ कीजिए, इससे नियम नहीं बना। नीचे से सबसे मिलती-जुलती बात चुनें।'));return}
    if(heard.right){
      answer(t('You are right, real life works that way. Tap the opposite idea below to see what would go wrong.','आप सही हैं, असल में ऐसा ही होता है। नीचे उल्टी बात चुनें और देखें क्या गड़बड़ होती।'))
      show(heard.belief);return
    }
    answer(t('Done. That is now the law in this village.','हो गया। इस गाँव में अब यही नियम है।'))
    set(heard.belief,true)
  }
  async function save(){
    try{
      const blob=await paperImage(world,hi,location.host||'Galat Universe',press)
      const file=new File([blob],'navgaon-times.png',{type:'image/png'})
      if(matchMedia('(pointer: coarse)').matches&&navigator.canShare?.({files:[file]})){
        await navigator.share({files:[file]}).catch(()=>{});return
      }
      const link=Object.assign(document.createElement('a'),{href:URL.createObjectURL(blob),download:file.name})
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
      say(t('Newspaper saved.','अख़बार सहेजा गया।'))
    }catch{say(t('Couldn’t make the picture. Take a screenshot instead.','तस्वीर नहीं बनी। स्क्रीनशॉट ले लें।'))}
  }
  async function share(){
    const link=location.protocol==='file:'?location.hash:location.href
    try{await navigator.clipboard.writeText(link);say(t('Link copied. Your friend will see the same village.','लिंक कॉपी हुआ। दोस्त को यही गाँव दिखेगा।'))}
    catch{window.prompt(t('Copy this link','यह लिंक कॉपी करें'),link)}
  }
  async function rule(b:Belief,changed:boolean){
    decide(old=>({...old,[b]:changed?'changed':'kept'}))
    if(!online)return
    try{
      const r=await fetch('/api/atlas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({law:b,changed})})
      const d=r.ok?await r.json():null
      if(Array.isArray(d?.laws))setAtlas(d.laws)
    }catch{/* The decision still shows on this screen. */}
  }

  const [lead,...rest]=frontPage(world,hi)
  const unit=t('m','मी')
  const rows:Record<Belief,[string,number,number]>={
    carry:[t('How far the ball went','गेंद कितनी आगे गई'),m.ball.odd,m.ball.real],
    heavy:[t('Height of the heavy ball','भारी गेंद की ऊँचाई'),m.two.odd,m.two.real],
    fade:[t('How far the puck slid','गोटी कितनी दूर गई'),m.puck.odd,m.puck.real]
  }
  return <div className="galat" data-start={start?"":undefined}>
    <section className="galatTitle">
      <div className="eyebrow">{t('YOUR VILLAGE','आपका गाँव')}</div>
      <h1>{t('What if your idea were true?','अगर आपकी बात सच होती?')}</h1>
      <p>{t('Pick an idea about how things fall or move. This village will follow it, right or wrong.','चीज़ें कैसे गिरती या चलती हैं, इस पर एक बात चुनें। यह गाँव वही मानेगा, सही हो या ग़लत।')}</p>
    </section>
    <div className="navGrid">
      <section className="townView">
        <div ref={view} className="modelView galatSky" data-odd={total}>
          {failed?<>{stills&&<img className="galatStill" src={still(focus&&world[focus]?focus:null)} onError={()=>dropStill(true)} alt={t('The village, following your idea','आपकी बात मानता गाँव')}/>}<Diagram m={m} world={world} view={stills&&focus?{carry:'20 10 680 135',heavy:'150 140 400 155',fade:'20 370 680 60'}[focus]:'0 0 720 440'}/></>:<canvas ref={canvas} aria-label={t('3D village that follows your idea. Drag to turn it.','आपकी बात मानने वाला 3D गाँव। घुमाने के लिए खींचें।')}/>}
          {!failed&&loading&&<span className="modelLoader" role="status">{t('Building Navgaon…','नवगाँव बन रहा है…')}</span>}
          <div className="galatKey">
            <span><i className="oddDot"/>{total?t('Your idea','आपकी बात'):t('Everything is normal','सब सामान्य है')}</span>
            {total>0&&<span><i className="dot"/>{t('Real life','असल में')}</span>}
          </div>
          {focus&&<button className="galatWide" onClick={()=>show(null)}>← {t('Whole village','पूरा गाँव')}</button>}
        </div>
        <div className="panel">
          <div className="timeline">
            <button className="play" onClick={()=>{if(!playing&&seconds>=2)seek(0);play(!playing)}}>{playing?<Pause/>:<Play/>}{playing?t('Pause','रोकें'):t('Play','चलाएँ')}</button>
            <input type="range" min={0} max={2000} value={Math.round(seconds*1000)} aria-label={t('Time','समय')} onChange={e=>{play(false);seek(Number(e.target.value)/1000)}}/>
            <span>{seconds.toFixed(2)} {t('s','से')}</span>
          </div>
          {focus?<><div className="galatRead" data-read={focus}>
            <span>{rows[focus][0]}</span>
            <span><i className="oddDot"/><strong>{rows[focus][1].toFixed(2)} {unit}</strong></span>
            <span><i className="dot"/><strong>{rows[focus][2].toFixed(2)} {unit}</strong></span>
          </div><small>{idea(focus,hi).where}</small></>
          :<small>{t('Nothing is strange yet. Pick an idea to change the village.','अभी सब सामान्य है। गाँव बदलने के लिए कोई बात चुनें।')}</small>}
        </div>
      </section>
      <aside className="notebook lawbook">
        <h2>{t('What do you think?','आप क्या सोचते हैं?')}</h2>
        <form onSubmit={e=>{e.preventDefault();listen()}}>
          <input value={sentence} maxLength={140} onChange={e=>write(e.target.value)} aria-label={t('Your idea in your own words','अपने शब्दों में आपका विचार')} placeholder={t('Example: bricks fall faster','जैसे: ईंट जल्दी गिरती है')}/>
          <button disabled={sentence.trim().length<3} aria-label={t('Try it','आज़माएँ')}><ArrowRight/></button>
        </form>
        <p className="heard" role="status">{reply||t('Type it in your own words, or tap one of these:','अपने शब्दों में लिखें या इनमें से एक चुनें:')}</p>
        <div className="laws">{beliefs.map(b=><button key={b} data-law={b} role="switch" aria-checked={world[b]} onClick={()=>{answer('');set(b,!world[b])}}>
          <span>{idea(b,hi).name}<small>{idea(b,hi).example}</small></span><i aria-hidden="true"/>
        </button>)}</div>
        {count(world)>0&&<a className="primary" href="#paper" onClick={e=>{e.preventDefault();document.getElementById('paper')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}>{t('Next: read the village news','अब गाँव की ख़बर पढ़ें')} <ArrowDown size={19}/></a>}
      </aside>
    </div>

    <section className="paper" id="paper" aria-label={paperName(hi)} key={worldLink(world)}>
      <header><strong>{paperName(hi)}</strong><span>{paperLine(world,hi)}</span></header>
      <article className="leadStory"><h2>{lead.title}</h2>{press&&<img src={press} width="1000" height="440" alt=""/>}<p>{lead.text}</p></article>
      {rest.length>0&&<div className="columns">{rest.map(s=><article key={s.title}><h3>{s.title}</h3><p>{s.text}</p></article>)}</div>}
    </section>
    <div className="paperTools">
      <button onClick={save}><Download/>{t('Save the newspaper','अख़बार सहेजें')}</button>
      <button onClick={share}><Link2/>{t('Send to a friend','दोस्त को भेजें')}</button>
      {total>0&&<button onClick={()=>{answer('');show(null);go(ours)}}><RotateCcw/>{t('Make everything normal again','सब पहले जैसा करें')}</button>}
      <span role="status">{note}</span>
    </div>
    <details className="workings"><summary>{t('How did we get these numbers?','ये संख्याएँ कैसे निकलीं?')}</summary>
      <p>{t('The story is made up. The numbers are worked out from the law, with no air slowing anything down.','कहानी काल्पनिक है। संख्याएँ नियम से निकाली गई हैं और हवा का असर नहीं माना गया।')}</p>
      <ul>{beliefs.map(b=><li key={b}><b>{idea(b,hi).name}:</b> {idea(b,hi).law}</li>)}</ul>
    </details>

    {total>0&&<section className="trial">
      <h2>{total===1?t('Now the trial: is your idea true?','अब फ़ैसला: क्या आपकी बात सच है?'):t('Now the trial: are your ideas true?','अब फ़ैसला: क्या आपकी बातें सच हैं?')}</h2>
      {beliefs.filter(b=>world[b]).map(b=>{
        const i=idea(b,hi),row=atlas?.find(x=>x.law===b),votes=row?row.kept+row.changed:0,done=verdicts[b]
        return <article key={b} data-trial-law={b}>
          <h3>“{i.name}”</h3>
          <div className="case">
            <div><b><Quote/>{t('Many people thought so','बहुत लोग यही मानते थे')}</b><p>{i.company}</p></div>
            <div><b><ShieldQuestion/>{i.crackTitle}</b><p>{i.crack}</p></div>
            <div><b><Check/>{t('Then someone tested it','फिर किसी ने जाँचकर देखा')}</b><p>{i.proof} {online&&<a href={i.source} target="_blank" rel="noopener noreferrer">{i.by} ↗</a>}</p></div>
          </div>
          <div className="verdict">
            {done?<p role="status">{done==='changed'?t('Good for you. Scientists change their minds all the time.','बहुत बढ़िया। वैज्ञानिक भी अक्सर अपनी राय बदलते हैं।'):t('Fair enough. Try the experiment and see if it holds.','ठीक है। प्रयोग करके देखें कि बात टिकती है या नहीं।')}
              {votes>0&&<> <strong data-atlas={b}>{t(`${row!.changed} of ${votes} ${votes===1?'person':'people'} changed their mind here.`,`यहाँ ${votes} में से ${row!.changed} ने राय बदली।`)}</strong></>}</p>
            :<><span>{t('What do you think now?','अब आप क्या सोचते हैं?')}</span>
              <button className="primary" data-verdict="changed" onClick={()=>rule(b,true)}>{t('I changed my mind','मेरी राय बदल गई')}</button>
              <button data-verdict="kept" onClick={()=>rule(b,false)}>{t('I still think it’s true','मुझे अब भी यह सच लगता है')}</button></>}
            <a href={'#v1-'+place[b]+'-0'}>{t('Try the experiment yourself','प्रयोग ख़ुद करके देखें')} →</a>
          </div>
        </article>
      })}
    </section>}
  </div>
}
