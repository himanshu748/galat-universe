'use client'
import {useEffect,useRef,useState} from 'react'
import {ArrowDown,ArrowRight,Check,Download,Link2,Pause,Play,Quote,RotateCcw,ShieldQuestion} from 'lucide-react'
import {beliefs,count,g,hear,ours,place,spoken,worldLink,worldMotion,type Belief,type World} from '../../lib/galat'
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
  const [focus,look]=useState<Belief|null>(()=>beliefs.find(b=>world[b])??null)
  const [sentence,write]=useState('')
  const [reply,answer]=useState('')
  const [seconds,setTime]=useState(.55)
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
  const clock=useRef(.55)
  const ref=useRef<Controls>({focus:focus&&place[focus],gravity:g,time:.55,angle:.38,zoom:focus?1.16:1,playing,snap:true,world})
  const m=worldMotion(world,seconds)
  const go=(next:World)=>{history.replaceState(null,'',worldLink(next));window.dispatchEvent(new HashChangeEvent('hashchange'))}

  useEffect(()=>{
    let dead=false
    import('../navgaon/engine').then(({mount})=>{
      if(dead||!canvas.current)return
      engine.current=mount(canvas.current,ref.current,[],()=>fail(true),lab=>show(beliefs.find(b=>place[b]===lab)!))
      load(false)
    }).catch(()=>{if(!dead)fail(true)})
    return ()=>{dead=true;engine.current?.dispose();engine.current=null}
  },[])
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
    ref.current.playing=playing;engine.current?.invalidate()
    if(!playing)return
    let id=0,last=performance.now(),painted=0
    const frame=(now:number)=>{
      const step=Math.min(.1,(now-last)/1000)*.55
      last=now
      if(!document.hidden){
        clock.current=(clock.current+step)%2.5
        ref.current.time=Math.min(2,clock.current)
        if(now-painted>=60){setTime(ref.current.time);painted=now}
      }
      id=requestAnimationFrame(frame)
    }
    id=requestAnimationFrame(frame)
    return ()=>cancelAnimationFrame(id)
  },[playing])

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
  function seek(s:number){clock.current=s;ref.current.time=s;setTime(s);engine.current?.invalidate()}
  function set(b:Belief,on:boolean){
    const next={...world,[b]:on}
    show(on?b:beliefs.find(k=>next[k])??null)
    if(playing)seek(0)
    go(next)
  }
  function listen(text=sentence){
    const heard=hear(text)
    if(!heard){answer(t('I can’t turn that into a law yet. Pick the closest one below.','इससे अभी नियम नहीं बना पाया। नीचे से सबसे मिलता-जुलता चुनें।'));return}
    if(heard.right){
      answer(t('That is how our universe already works. Switch on the opposite below and see what breaks.','हमारा यूनिवर्स ऐसे ही चलता है। नीचे इसका उल्टा चुनें और देखें क्या बिगड़ता है।'))
      show(heard.belief);return
    }
    answer(t('Done. That is now the law in Navgaon.','हो गया। नवगाँव में अब यही नियम है।'))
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
      say(t('Front page saved.','पहला पन्ना सहेजा गया।'))
    }catch{say(t('Couldn’t make the picture. Take a screenshot instead.','तस्वीर नहीं बनी। स्क्रीनशॉट ले लें।'))}
  }
  async function share(){
    const link=location.protocol==='file:'?location.hash:location.href
    try{await navigator.clipboard.writeText(link);say(t('Link copied. It opens this exact universe.','लिंक कॉपी हुआ। इससे यही यूनिवर्स खुलेगा।'))}
    catch{window.prompt(t('Copy this universe','यह यूनिवर्स कॉपी करें'),link)}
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
    carry:[t('Ball from launch point','गेंद की दूरी'),m.ball.odd,m.ball.real],
    heavy:[t('2 kg ball above ground','2 किलो गेंद की ऊँचाई'),m.two.odd,m.two.real],
    fade:[t('Puck distance','गोटी की दूरी'),m.puck.odd,m.puck.real]
  }
  return <div className="galat">
    <section className="galatTitle">
      <div className="eyebrow">{t('YOUR UNIVERSE','आपका यूनिवर्स')}</div>
      <h1>{t('Make your wrong answer the law','अपने ग़लत जवाब को नियम बनाएँ')}</h1>
      <p>{t('Say what you believe about moving or falling things. Navgaon will obey you, whatever it costs.','चलती या गिरती चीज़ों के बारे में जो आप मानते हैं, बताइए। नवगाँव वही मानेगा, चाहे जो हो जाए।')}</p>
    </section>
    <div className="navGrid">
      <section className="townView">
        <div className="modelView galatSky" data-odd={total}>
          {failed?<>{stills&&<img className="galatStill" src={still(focus&&world[focus]?focus:null)} onError={()=>dropStill(true)} alt={t('Navgaon village, running on your laws','आपके नियमों से चलता नवगाँव')}/>}<Diagram m={m} world={world} view={stills&&focus?{carry:'20 10 680 135',heavy:'150 140 400 155',fade:'20 370 680 60'}[focus]:'0 0 720 440'}/></>:<canvas ref={canvas} aria-label={t('3D village running on your laws. Drag to rotate.','आपके नियमों से चलता 3D गाँव। घुमाने के लिए खींचें।')}/>}
          {!failed&&loading&&<span className="modelLoader" role="status">{t('Building Navgaon…','नवगाँव बन रहा है…')}</span>}
          <div className="galatKey">
            <span><i className="oddDot"/>{total?t('Your law','आपका नियम'):t('Every law is ours','सब नियम हमारे')}</span>
            {total>0&&<span><i className="dot"/>{t('Our universe','हमारा यूनिवर्स')}</span>}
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
          :<small>{t('Three experiments share one clock. Switch on a law to change one.','तीन प्रयोग एक ही घड़ी से चलते हैं। कोई नियम चालू करके एक को बदलें।')}</small>}
        </div>
      </section>
      <aside className="notebook lawbook">
        <h2>{t('What do you believe?','आप क्या मानते हैं?')}</h2>
        <form onSubmit={e=>{e.preventDefault();listen()}}>
          <input value={sentence} maxLength={140} onChange={e=>write(e.target.value)} aria-label={t('Your idea in your own words','अपने शब्दों में आपका विचार')} placeholder={t('e.g. bricks fall faster','जैसे: ईंट जल्दी गिरती है')}/>
          <button disabled={sentence.trim().length<3} aria-label={t('Make it the law','इसे नियम बनाएँ')}><ArrowRight/></button>
        </form>
        <p className="heard" role="status">{reply||t('English, Hindi or Hinglish. Or switch on a law:','हिंदी, अंग्रेज़ी या हिंग्लिश। या कोई नियम चालू करें:')}</p>
        <div className="laws">{beliefs.map(b=><button key={b} data-law={b} role="switch" aria-checked={world[b]} onClick={()=>{answer('');set(b,!world[b])}}>
          <span>{idea(b,hi).name}<small>{idea(b,hi).law}</small></span><i aria-hidden="true"/>
        </button>)}</div>
        <a className="primary" href="#paper" onClick={e=>{e.preventDefault();document.getElementById('paper')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}>{t('Read tomorrow’s paper','कल का अख़बार पढ़ें')} <ArrowDown size={19}/></a>
      </aside>
    </div>

    <section className="paper" id="paper" aria-label={paperName(hi)} key={worldLink(world)}>
      <header><strong>{paperName(hi)}</strong><span>{paperLine(world,hi)}</span></header>
      <article className="leadStory"><h2>{lead.title}</h2>{press&&<img src={press} width="1000" height="440" alt=""/>}<p>{lead.text}</p></article>
      {rest.length>0&&<div className="columns">{rest.map(s=><article key={s.title}><h3>{s.title}</h3><p>{s.text}</p></article>)}</div>}
    </section>
    <div className="paperTools">
      <button onClick={save}><Download/>{t('Save front page','पहला पन्ना सहेजें')}</button>
      <button onClick={share}><Link2/>{t('Send this universe','यह यूनिवर्स भेजें')}</button>
      {total>0&&<button onClick={()=>{answer('');show(null);go(ours)}}><RotateCcw/>{t('Back to our universe','हमारे यूनिवर्स में लौटें')}</button>}
      <span role="status">{note}</span>
    </div>
    <p className="modelNote">{t('Every number is worked out from the law with no air in the way. The people and the elephant are made up.','हर संख्या नियम से निकाली गई है और हवा का असर नहीं माना गया। लोग और हाथी काल्पनिक हैं।')}</p>

    {total>0&&<section className="trial">
      <h2>{total===1?t('Now put your law on trial','अब अपने नियम को परखें'):t('Now put your laws on trial','अब अपने नियमों को परखें')}</h2>
      {beliefs.filter(b=>world[b]).map(b=>{
        const i=idea(b,hi),row=atlas?.find(x=>x.law===b),votes=row?row.kept+row.changed:0,done=verdicts[b]
        return <article key={b} data-trial-law={b}>
          <h3>{i.name}</h3>
          <div className="case">
            <div><b><Quote/>{t('You’re in good company','आप अकेले नहीं')}</b><p>{i.company}</p></div>
            <div><b><ShieldQuestion/>{i.crackTitle}</b><p>{i.crack}</p></div>
            <div><b><Check/>{t('Then someone checked','फिर किसी ने जाँचा')}</b><p>{i.proof} {online&&<a href={i.source} target="_blank" rel="noopener noreferrer">{i.by} ↗</a>}</p></div>
          </div>
          <div className="verdict">
            {done?<p role="status">{done==='changed'?t('Mind changed. That is what a physicist does all day.','राय बदली। वैज्ञानिक रोज़ यही करते हैं।'):t('Fair enough. Try to break it in the lab.','ठीक है। प्रयोगशाला में इसे तोड़ने की कोशिश कीजिए।')}
              {votes>0&&<> <strong data-atlas={b}>{t(`${row!.changed} of ${votes} ${votes===1?'person':'people'} changed their mind here.`,`यहाँ ${votes} में से ${row!.changed} ने राय बदली।`)}</strong></>}</p>
            :<><span>{t('What do you say now?','अब क्या कहेंगे?')}</span>
              <button className="primary" data-verdict="changed" onClick={()=>rule(b,true)}>{t('I changed my mind','मेरी राय बदल गई')}</button>
              <button data-verdict="kept" onClick={()=>rule(b,false)}>{t('I’m keeping my law','मेरा नियम ही सही')}</button></>}
            <a href={'#v1-'+place[b]+'-0'}>{t('Test it in the lab','प्रयोग से जाँचें')} →</a>
          </div>
        </article>
      })}
    </section>}
  </div>
}
