import {Sparkles,Box,FlaskConical,ScanLine,UsersRound} from 'lucide-react'
type View='home'|'lab'|'map'|'reality'|'class'|'galat'
export default function Masthead({hi,language,view,online,openTown,home}:{
  hi:boolean,language:(on:boolean)=>void,view:View,online:boolean,openTown?:()=>void,home?:()=>void
}){
  const t=(en:string,hn:string)=>hi?hn:en
  const active=(id:View)=>view===id?'page':undefined
  return <header className="mast">
    <a className="logo" href={view==='class'?'/':'#'} aria-label="Galat Universe">
      <svg viewBox="0 0 50 48" aria-hidden="true">
        <circle cx="24" cy="25" r="16.5" fill="#ff662f"/>
        <path d="M9 25C-9 40 13 39 31 27S49 8 37 12" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
        <path d="M12 2q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6Z" fill="currentColor"/>
        <circle cx="44" cy="35" r="2.5" fill="#ff662f"/>
      </svg>Galat Universe
    </a>
    <nav className="topNav" aria-label={t('Main','मुख्य')}>
      <a href={view==='class'?'/#galat':'#galat'} aria-current={active('galat')}><Sparkles/>{t('My universe','मेरा यूनिवर्स')}</a>
      {home?<button aria-current={active('lab')} onClick={home}><FlaskConical/>{t('Solo lab','एकल प्रयोग')}</button>:<a href="/#lab"><FlaskConical/>{t('Solo lab','एकल प्रयोग')}</a>}
      <div className="homeLinks">
        {openTown?<button className="villageEntry" aria-current={active('map')} onClick={openTown}><Box/>{t('3D Navgaon','3D नवगाँव')}</button>:<a href="/#navgaon"><Box/>{t('3D Navgaon','3D नवगाँव')}</a>}
        <a href={view==='class'?'/#reality':'#reality'} aria-current={active('reality')}><ScanLine/>{t('Reality Check','वीडियो जाँच')}</a>
        {online&&<a aria-current={active('class')} href="/classroom" onClick={view==='class'?e=>e.preventDefault():undefined}><UsersRound/><span className="wideOnly">{t('Live classroom','लाइव कक्षा')}</span><span className="slimOnly">{t('Classroom','कक्षा')}</span></a>}
      </div>
    </nav>
    <div className="languages"><button lang="en" aria-pressed={!hi} onClick={()=>language(false)}>English</button><button lang="hi" aria-pressed={hi} onClick={()=>language(true)}>हिंदी</button></div>
  </header>
}
