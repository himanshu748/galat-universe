import {useEffect,useRef,useState} from 'react'
import {Sparkles,Box,FlaskConical,Menu,ScanLine,UsersRound,X} from 'lucide-react'
type View='home'|'lab'|'map'|'reality'|'class'|'galat'
export default function Masthead({hi,language,view,online,openTown,home}:{
  hi:boolean,language:(on:boolean)=>void,view:View,online:boolean,openTown?:()=>void,home?:()=>void
}){
  const t=(en:string,hn:string)=>hi?hn:en
  const active=(id:View)=>view===id?'page':undefined
  const [open,setOpen]=useState(false)
  const bar=useRef<HTMLElement>(null)
  useEffect(()=>{
    if(!open)return
    const away=(e:Event)=>{if(!bar.current?.contains(e.target as Node))setOpen(false)}
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);bar.current?.querySelector<HTMLElement>('.menuButton')?.focus()}}
    document.addEventListener('pointerdown',away);document.addEventListener('keydown',escape)
    return ()=>{document.removeEventListener('pointerdown',away);document.removeEventListener('keydown',escape)}
  },[open])
  return <header className="mast" ref={bar}>
    <a className="logo" href={view==='class'?'/':'#'} aria-label="Galat Universe">
      <svg viewBox="0 0 50 48" aria-hidden="true">
        <circle cx="24" cy="25" r="16.5" fill="#ff662f"/>
        <path d="M9 25C-9 40 13 39 31 27S49 8 37 12" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
        <path d="M12 2q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6Z" fill="currentColor"/>
        <circle cx="44" cy="35" r="2.5" fill="#ff662f"/>
      </svg>Galat Universe
    </a>
    <nav id="topNav" className={'topNav'+(open?' open':'')} aria-label={t('Main','मुख्य')} onClick={()=>setOpen(false)}>
      <a href={view==='class'?'/#galat':'#galat'} aria-current={active('galat')}><Sparkles/>{t('My universe','मेरा यूनिवर्स')}</a>
      {home?<button aria-current={active('lab')} onClick={home}><FlaskConical/>{t('Solo lab','एकल प्रयोग')}</button>:<a href="/#lab"><FlaskConical/>{t('Solo lab','एकल प्रयोग')}</a>}
      <div className="homeLinks">
        {openTown?<button className="villageEntry" aria-current={active('map')} onClick={openTown}><Box/>{t('3D Navgaon','3D नवगाँव')}</button>:<a href="/#navgaon"><Box/>{t('3D Navgaon','3D नवगाँव')}</a>}
        <a href={view==='class'?'/#reality':'#reality'} aria-current={active('reality')}><ScanLine/>{t('Reality Check','वीडियो जाँच')}</a>
        {online&&<a aria-current={active('class')} href="/classroom" onClick={view==='class'?e=>e.preventDefault():undefined}><UsersRound/>{t('Live classroom','लाइव कक्षा')}</a>}
      </div>
    </nav>
    <div className="languages"><button lang="en" aria-pressed={!hi} onClick={()=>language(false)}>English</button><button lang="hi" aria-pressed={hi} onClick={()=>language(true)}>हिंदी</button></div>
    <button className="menuButton" aria-expanded={open} aria-controls="topNav" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}{t('Menu','मेन्यू')}</button>
  </header>
}
