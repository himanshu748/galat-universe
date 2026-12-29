'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {ArrowRight,ArrowUpRight,BookOpenCheck,ChevronLeft,LogOut,Presentation,X} from 'lucide-react'
import {lesson,type Lab} from '../../lib/labs'

type Mode='login'|'register'|'forgot'|'reset'
type Active={room:string,expires:string,round:number,lab:Lab}
type Props={hi:boolean,create:ReactNode,previous:string,returning?:boolean}
async function request(op:string,values:Record<string,string>={},route='teacher'){
  try{
    const r=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},
      cache:'no-store',body:JSON.stringify({op,...values}),signal:AbortSignal.timeout(22000)})
    return await r.json()
  }catch{return {error:'offline'}}
}
export function Logout({hi}:{hi:boolean}){
  const [busy,set]=useState(false)
  const [failed,warn]=useState(false)
  return <button className="logout" disabled={busy} onClick={async()=>{
    set(true)
    const result=await request('logout')
    if(result.ok){location.replace('/classroom');return}
    set(false);warn(true)
  }}><LogOut size={15}/>{failed?(hi?'फिर प्रयास करें':'Retry sign out'):(hi?'साइन आउट':'Sign out')}</button>
}

export default function Teacher({hi,create,previous,returning}:Props){
  const t=(en:string,hn:string)=>hi?hn:en
  const [state,set]=useState<'loading'|'demo'|'signed'|'guest'|'offline'>('loading')
  const [rooms,active]=useState<Active[]>([])
  const [email,write]=useState('')
  const [password,secret]=useState('')
  const [mode,change]=useState<Mode>('login')
  const [message,notice]=useState('')
  const [busy,wait]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null)
  const reset=useRef('')
  const started=useRef(false)
  function open(next:Mode='login',status=''){
    secret('');change(next);notice(status)
    if(!dialog.current?.open)dialog.current?.showModal()
  }
  async function refresh(){
    set('loading')
    const account=await request('status')
    if(account.demo){set('demo');return}
    if(account.error){set('offline');return}
    if(!account.signedIn){set('guest');return}
    if(returning){location.reload();return}
    const result=await request('list',{},'classroom')
    if(result.error){set(result.error==='login'?'guest':'offline');return}
    write(account.email||'');active(result.rooms);set('signed')
  }
  useEffect(()=>{
    if(!started.current){
    started.current=true
    const params=new URLSearchParams(location.search)
    if(params.has('token')||params.has('error')){
      reset.current=params.get('token')||''
      history.replaceState(null,'',location.pathname+location.hash)
      if(reset.current)open('reset')
      else open('forgot','expired')
    }
    void refresh()
    }
    const reload=()=>{if(!document.hidden&&!dialog.current?.open)void refresh()}
    document.addEventListener('visibilitychange',reload)
    window.addEventListener('pageshow',reload)
    return ()=>{document.removeEventListener('visibilitychange',reload);window.removeEventListener('pageshow',reload)}
  },[])
  useEffect(()=>{
    if(!rooms.length||state!=='signed')return
    const timer=setTimeout(()=>void refresh(),Math.max(2000,Math.min(...rooms.map(r=>Date.parse(r.expires)))-Date.now()+500))
    return ()=>clearTimeout(timer)
  },[rooms,state])
  const labels:Record<Mode,string>={
    login:t('Teacher sign in','शिक्षक साइन इन'),register:t('Create teacher account','शिक्षक खाता बनाएँ'),
    forgot:t('Reset your password','पासवर्ड बदलें'),reset:t('Choose a new password','नया पासवर्ड चुनें')}
  const action:Record<Mode,string>={
    login:t('Sign in','साइन इन'),register:t('Create account','खाता बनाएँ'),
    forgot:t('Send reset link','रीसेट लिंक भेजें'),reset:t('Save password','पासवर्ड सहेजें')}
  const alerts:Record<string,string>={
    credentials:t('Check your email and password.','ईमेल और पासवर्ड जाँचें।'),
    password:t('Use 12 to 128 characters.','12 से 128 अक्षर रखें।'),
    verify:t('Check your inbox to verify your email, then sign in.','ईमेल में लिंक से पुष्टि करके साइन इन करें।'),
    sent:t('If your account exists, a reset link is on its way.','यदि खाता मौजूद है तो रीसेट लिंक मिलेगा।'),
    changed:t('Password saved. Sign in with your new password.','पासवर्ड सहेजा गया। नए पासवर्ड से साइन इन करें।'),
    expired:t('This link is invalid or expired. Request a new one.','लिंक अमान्य या पुराना है। नया लिंक माँगें।'),
    limit:t('Please wait a minute before trying again.','एक मिनट बाद फिर प्रयास करें।'),
    invalid:t('Check the details and try again.','जानकारी जाँचकर फिर प्रयास करें।'),
    offline:t('Sign-in is unavailable. Please try again.','साइन इन उपलब्ध नहीं है। फिर प्रयास करें।')}
  async function submit(){
    if(busy)return
    wait(true);notice('')
    const result=await request(mode,mode==='reset'?{password,token:reset.current}:mode==='forgot'?{email}:{email,password})
    wait(false);secret('')
    if(result.error){notice(result.error);return}
    if(mode==='login'){dialog.current?.close();await refresh();return}
    if(mode==='reset')reset.current=''
    open('login',mode==='register'?'verify':mode==='reset'?'changed':'sent')
  }
  return <section className="notebook teacher">
    <div className="teacherTitle"><div className="eyebrow"><Presentation/>{t('Teacher','शिक्षक')}</div>{state==='signed'&&<Logout hi={hi}/>}</div>
    <h2>{state==='signed'&&rooms.length?t('Your classrooms','आपकी कक्षाएँ'):t('Host a class','कक्षा शुरू करें')}</h2>
    {state==='signed'?<>
      <small className="teacherId">{email}</small>
      {rooms.length===0&&<p>{t('Your classes last 90 minutes. Sign in on another device to resume.','कक्षा 90 मिनट तक चलेगी। दूसरे डिवाइस पर साइन इन करके इसे जारी रखें।')}</p>}
      {rooms.map(r=><a className="resumeRoom" key={r.room} href={'#host='+r.room}><span>{lesson(r.lab,hi).name}
        <small>{t('Round','दौर')} {r.round} · {t('Ends','समाप्ति')} {new Date(r.expires).toLocaleTimeString(hi?'hi-IN':'en-IN',{hour:'2-digit',minute:'2-digit'})}</small></span><ArrowUpRight size={20}/></a>)}
      {rooms.length<3?create:<small>{t('End a class to open another.','नई कक्षा के लिए पुरानी कक्षा समाप्त करें।')}</small>}
    </>:<>
      <p>{t('Lead up to 60 learners through three experiments. Each classroom lasts 90 minutes.','तीन प्रयोग, 60 तक विद्यार्थी। हर कक्षा 90 मिनट तक चलती है।')}</p>
      {state==='demo'?<>{create}{previous&&<a href={'#host='+previous}>{t('Resume my room','मेरी कक्षा में लौटें')} →</a>}</>:
       state==='offline'?<><small role="alert">{alerts.offline}</small><button className="primary" onClick={refresh}>{t('Retry','फिर प्रयास करें')}</button></>:
       <><button className="primary" data-auth="login" disabled={state==='loading'} onClick={()=>open()}>{t('Sign in to host','साइन इन करें')} <ArrowRight size={19}/></button>
         <button className="textBtn" data-auth="register" onClick={()=>open('register')}>{labels.register}</button></>}
    </>}
    <dialog className="authDialog" aria-labelledby="auth-title" ref={dialog} onClose={()=>{secret('');notice('')}}>
      <div className="teacherTitle"><div className="eyebrow"><BookOpenCheck/>{t('Teacher access','शिक्षक प्रवेश')}</div>
        <button className="xBtn" aria-label={t('Close','बंद करें')} onClick={()=>dialog.current?.close()}><X size={20}/></button></div>
      <h2 id="auth-title">{labels[mode]}</h2>
      {mode==='register'&&<p>{t('Verify your email to host. Learners join without accounts.','कक्षा बनाने के लिए ईमेल की पुष्टि करें। विद्यार्थियों को खाते की ज़रूरत नहीं है।')}</p>}
      {message&&<div className="authNotice" role="status">{alerts[message]||alerts.offline}</div>}
      <form onSubmit={e=>{e.preventDefault();void submit()}}>
        {mode!=='reset'&&<label>{t('Email','ईमेल')}<input name="email" type="email" required maxLength={254} autoComplete="username" value={email} onChange={e=>write(e.target.value)}/></label>}
        {mode!=='forgot'&&<label>{t('Password','पासवर्ड')}<input name="password" type="password" required minLength={mode==='login'?1:12} maxLength={128}
          autoComplete={mode==='login'?'current-password':'new-password'} value={password} onChange={e=>secret(e.target.value)}/>{mode!=='login'&&<small>{alerts.password}</small>}</label>}
        <button className="primary" data-auth="submit" disabled={busy}>{action[mode]} <ArrowRight size={19}/></button>
      </form>
      <div className="authLinks">{mode==='login'?<>
        <button disabled={busy} className="textBtn" onClick={()=>open('register')}>{action.register}</button>
        <button disabled={busy} className="textBtn" onClick={()=>open('forgot')}>{t('Forgot password?','पासवर्ड भूल गए?')}</button></>:
        <button disabled={busy} className="textBtn" onClick={()=>open()}><ChevronLeft size={15}/>{t('Back to sign in','साइन इन पर लौटें')}</button>}</div>
    </dialog>
  </section>
}
