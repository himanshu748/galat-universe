import {useEffect,useRef} from 'react'
import {Sparkles,Box,FlaskConical,Menu,ScanLine,UsersRound,X} from 'lucide-react'
type View='home'|'lab'|'map'|'reality'|'class'|'galat'
export default function Masthead({hi,language,view,online,openTown,townHref,home}:{
  hi:boolean,language:(on:boolean)=>void,view:View,online:boolean,openTown?:()=>void,townHref?:string,home?:()=>void
}){
  const t=(en:string,hn:string)=>hi?hn:en
  const active=(id:View)=>view===id?'page':undefined
  const menu=useRef<HTMLDetailsElement>(null)
  const nav=useRef<HTMLElement>(null)
  function close(){if(menu.current?.open)menu.current.open=false}
  useEffect(()=>{
    const away=(e:Event)=>{
      const target=e.target as Element
      if(!menu.current?.contains(target)&&!nav.current?.contains(target))close()
    }
    const escape=(e:KeyboardEvent)=>{
      if(e.key!=='Escape'||!menu.current?.open)return
      close()
      menu.current.querySelector('summary')?.focus()
    }
    document.addEventListener('pointerdown',away)
    document.addEventListener('focusin',away)
    document.addEventListener('keydown',escape)
    return ()=>{
      document.removeEventListener('pointerdown',away)
      document.removeEventListener('focusin',away)
      document.removeEventListener('keydown',escape)
    }
  },[])
  return <header className="mast">
    <a className="logo" href={view==='class'?'/':'#'} aria-label="Galat Universe">
      <svg viewBox="0 0 50 48" aria-hidden="true">
        <circle cx="24" cy="25" r="16.5" fill="#ff662f"/>
        <path d="M9 25C-9 40 13 39 31 27S49 8 37 12" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
        <path d="M12 2q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6Z" fill="currentColor"/>
        <circle cx="44" cy="35" r="2.5" fill="#ff662f"/>
      </svg>Galat Universe
    </a>
    {/* The browser owns open, including taps before hydration. Keep one nav for both layouts. */}
    <details className="menuToggle" ref={menu} suppressHydrationWarning>
      <summary className="menuButton" aria-controls="topNav"><Menu/><X/>{t('Menu','मेन्यू')}</summary>
    </details>
    <nav ref={nav} id="topNav" className="topNav" aria-label={t('Main','मुख्य')} onClick={close}>
      <a href={view==='class'?'/#galat':'#galat'} aria-current={active('galat')}><Sparkles/>{t('Try your idea','अपनी बात आज़माएँ')}</a>
      {home?<button aria-current={active('lab')} onClick={home}><FlaskConical/>{t('Cart puzzle','ट्रॉली पहेली')}</button>:<a href="/#lab"><FlaskConical/>{t('Cart puzzle','ट्रॉली पहेली')}</a>}
      <div className="homeLinks">
        {openTown?<button className="villageEntry" aria-current={active('map')} onClick={openTown}><Box/>{t('3D village','3D गाँव')}</button>:<a className={townHref?'villageEntry':undefined} href={townHref??'/#navgaon'}><Box/>{t('3D village','3D गाँव')}</a>}
        <a href={view==='class'?'/#reality':'#reality'} aria-current={active('reality')}><ScanLine/>{t('Video check','वीडियो जाँच')}</a>
        {online&&<a aria-current={active('class')} href="/classroom" onClick={view==='class'?e=>e.preventDefault():undefined}><UsersRound/>{t('For classrooms','कक्षा के लिए')}</a>}
      </div>
    </nav>
    <div className="languages"><button lang="en" aria-pressed={!hi} onClick={()=>language(false)}>English</button><button lang="hi" aria-pressed={hi} onClick={()=>language(true)}>हिंदी</button></div>
  </header>
}
