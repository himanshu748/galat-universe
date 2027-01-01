'use client'
import {useEffect,useState} from 'react'
import Scene from './Scene'
import {drop,glide,lesson,type Lab,type Mode} from '../lib/labs'
import {sample} from '../lib/physics'

function Street({yard,mode,p,hi,gravity}:{yard:boolean,mode:Mode,p:number,hi:boolean,gravity:number}){
  const d=drop(mode,p,gravity),g=glide(mode,p)
  const y=(height:number)=>333-height*51
  return <svg className="scene" viewBox="0 0 860 442" role="img" aria-label={lesson(yard?'drop':'glide',hi).name}>
    <rect width="860" height="442" fill={yard?'#bfdeda':'#ffdc9d'}/>
    <circle cx="734" cy="85" r="43" fill="#fff2b6"/>
    <path d="M-12 80Q32 48 60 65Q86 15 142 47Q190 43 207 80M466 145Q511 80 549 119Q586 102 626 145" fill="#fffbe3"/>
    {[0,1,2,3,4,5,6,7].map(i=><g key={i} transform={'translate('+i*112+' '+(156+(i*79)%90)+')'}>
      <rect width="114" height="235" fill={['#d9895d','#fac381','#e8ae7a','#a5b99b'][i%4]}/>
      <path d="M-4 0H114M10 36H98" stroke="#914f36" strokeWidth="7"/>
      {[20,66].map(x=><rect key={x} x={x} y="39" rx="3" width="24" height="40" fill="#3f6965"/>)}
      <path d="M11 105V83H100V105M11 92H100" fill="none" stroke="#785340" strokeWidth="3"/>
    </g>)}
    <path d="M0 10Q325 166 860 18" stroke="#253a39" strokeWidth="3" fill="none"/>
    {[0,1,2,3,4,5,6,7,8,9,10].map(i=><path key={i} transform={'translate('+(i*80)+' '+(18+i*25-i*i*2.4)+')'} d="M0 0L30 5 10 34Z" fill={['#bd3a27','#1859cd','#f9af32'][i%3]}/>)}
    <rect y="333" width="860" height="110" fill={yard?'#de9e67':'#d5b37f'}/>
    <path d="M0 334H860" stroke="#fff6d2" strokeWidth="6"/>
    {yard?<>{[245,595].map((x,i)=><g key={x}>
      <path d={'M'+x+' '+y(d.h)+'V333'} stroke="#fffde7" strokeWidth="4" strokeDasharray="9 7"/>
      <circle cx={x} cy={y(d.b)} r="17" fill="#ffbd49" stroke="#132e36" strokeWidth="3"/>
      {i===1&&<><circle cx={x} cy={y(d.b)} r="23" fill="none" stroke="#c54216" strokeWidth="5"/>
        <circle cx={x} cy={y(d.a)} r="15" fill="#1859cd" stroke="white" strokeWidth="3"/></>}
      <text x={x} y="380" textAnchor="middle" fontSize="25" fill="#15333a" fontWeight="bold">{i?d.mass:1} kg</text>
    </g>)}<text x="430" y="421" fontSize="21" textAnchor="middle">{d.h} m · {hi?'हवा नहीं है':'No air'}</text></>:
    <><rect y="296" width="860" height="147" fill={mode==='split'?'#b4dfdf':'#eabe81'}/>
    {[0,1,2,3,4].map(i=><g key={i}><path d={'M'+(90+170*i)+' 307v87'} stroke="white" strokeWidth="4"/><text x={90+170*i} y="427" textAnchor="middle" fontSize="22">{i} m</text></g>)}
    <path d="M29 344H830" stroke="white" strokeWidth="3" strokeDasharray="10 12"/>
    <ellipse cx={90+170*g.a} cy="322" rx="31" ry="14" fill="#1859cd" stroke="#15333a" strokeWidth="3"/>
    <ellipse cx={90+170*g.b} cy="369" rx="31" ry="14" fill="none" stroke="#c54216" strokeWidth="6"/></>}
  </svg>
}

export default function LabBoard({lab,mode,hi,gravity=9.8}:{lab:Lab,mode:Mode,hi:boolean,gravity?:number}){
  const [p,setP]=useState(1)
  const [run,setRun]=useState(1)
  const t=(en:string,hn:string)=>hi?hn:en
  useEffect(()=>{
    if(!run)return
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setP(1);return}
    const start=performance.now()
    let id:number
    function frame(now:number){
      const next=Math.max(0,Math.min(1,(now-start)/2800))
      setP(next)
      if(next<1)id=requestAnimationFrame(frame)
    }
    id=requestAnimationFrame(frame)
    return ()=>cancelAnimationFrame(id)
  },[mode,lab,run,gravity])
  const trial=mode==='control'?'fast':mode==='split'?'brake':'cruise'
  const s=sample(trial,p*9.8/gravity,gravity),d=drop(mode,p,gravity),g=glide(mode,p)
  const info=lesson(lab,hi)
  const times=lab==='drop', puck=lab==='glide'
  const u=times?t('s','से'):t('m','मी')
  const a=times?d.ta:puck?g.a:s.a, b=times?d.tb:puck?g.b:s.b
  const elapsed=times?d.t:puck?g.t:s.t
  return <section className="board classBoard">
    <div className="scene-top"><b>{info.name}</b><span>{mode==='base'?t('What we see first','पहले यह दिखता है'):info[mode]}</span></div>
    {lab==='cart'?<Scene trial={trial} progress={p} hi={hi} gravity={gravity}/>:<Street yard={times} mode={mode} p={p} hi={hi} gravity={gravity}/>}
    <div className="panel">
      <div className="timeline"><button className="play" onClick={()=>setRun(v=>v+1)}>↻ {t('Replay','फिर देखें')}</button>
        <input type="range" min="0" max="1000" value={Math.round(p*1000)} aria-label={t('Time','समय')} onChange={e=>{setRun(0);setP(Number(e.target.value)/1000)}}/>
        <span>{elapsed.toFixed(2)} {t('s','से')}</span></div>
      <div className="readings"><span><i className="dot"/>A · {a.toFixed(2)} {u}</span><span><i className="ring"/>B · {b.toFixed(2)} {u}</span><span>{t('Difference','अंतर')} <b>{Math.abs(b-a).toFixed(2)} {u}</b></span></div>
      <small>{times?t('How long the ball on the right takes to land, by each guess. Drag the slider to look closely.','हर अंदाज़े के हिसाब से दाईं गेंद कितनी देर में गिरेगी। ध्यान से देखने के लिए स्लाइडर खींचें।'):t('Computer model · No air to slow things down','कंप्यूटर मॉडल · हवा का असर नहीं')}</small>
    </div>
  </section>
}
