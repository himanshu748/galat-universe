'use client'
import {useEffect,useState,useRef} from 'react'
import {QRCodeSVG} from 'qrcode.react'
import Galaxy from './Galaxy'
import Teacher,{Logout} from './Teacher'
import Masthead from '../Masthead'
import {ScanQrCode,ArrowRight,UsersRound,Expand,X,Copy,ExternalLink} from 'lucide-react'
import LabBoard from '../LabBoard'
import {labs,lesson,type Lab,type Mode} from '../../lib/labs'
import './room.css'

type Vote='a'|'b'
type Stage='lobby'|'vote'|'reveal'|'test'|'revote'|'results'
type State={room:string,host:boolean,account:boolean,practice?:boolean,lab:Lab,trial:Mode,stage:Stage,revision:number,round:number,seats:number,
  received:number,expires:string,first:Vote|null,second:Vote|null,before:number[]|null,after:number[]|null,switched:number|null}
type Target={room:string,teacher:boolean,practice?:boolean}
const valid=/^#(host|join|practice)=([\w-]{32})$/
const key='gu-last-host'

export default function Classroom(){
  const [hi,language]=useState(false)
  const t=(en:string,hn:string)=>hi?hn:en
  const [room,setRoom]=useState<State>()
  const [target,setTarget]=useState<Target>()
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [ended,setEnded]=useState(false)
  const [selection,select]=useState<Vote>()
  const [closing,confirmClose]=useState(false)
  const [copied,copy]=useState(false)
  const [previous,remember]=useState('')
  const [address,write]=useState('')
  const [base,setBase]=useState('')
  const ongoing=useRef<AbortController|null>(null)
  const qrDialog=useRef<HTMLDialogElement>(null)
  const clean=useRef(false)
  const waiting=useRef(false)
  const retry=useRef(0)
  const [tick,setTick]=useState(0)
  const labels:Record<Stage,string>={
    lobby:t('Lobby','प्रतीक्षा'),vote:t('First vote','पहला मत'),reveal:t('First reveal','पहले नतीजे'),
    test:t('Experiment','प्रयोग'),revote:t('Vote again','फिर मत दें'),results:t('Results','नतीजे')}
  const errors:Record<string,string>={
    host_limit:t('You have three active classes. End one to open another.','नई कक्षा के लिए एक कक्षा समाप्त करें।'),
    login:t('Sign in with the teacher account that created this room.','इस कक्षा के शिक्षक खाते से साइन इन करें।'),
    offline:t('Classroom unavailable. Check your connection and retry.','कक्षा से संपर्क नहीं हुआ। कनेक्शन जाँचकर फिर कोशिश करें।'),
    denied:t('This browser has no session for that role. Use the original browser or a student link.','मूल ब्राउज़र या विद्यार्थी लिंक इस्तेमाल करें।'),
    ended:t('This room has closed or expired.','कक्षा बंद हो गई या समय समाप्त हुआ।'),
    busy:t('All practice rooms are in use. Try again in a few minutes.','सभी अभ्यास कक्षाएँ व्यस्त हैं। कुछ मिनट बाद कोशिश करें।'),
    full:t('Room limit reached.','कक्षा की सीमा पूरी हुई।'),
    locked:t('Voting is locked. Try joining when the teacher starts another round.','मतदान बंद है। अगले दौर में जुड़ें।'),
    stale:t('The room moved on. Refreshing…','कक्षा आगे बढ़ गई। अपडेट हो रहा है…'),
    invalid:t('Check your invitation or try the action again.','लिंक जाँचें या फिर कोशिश करें।'),
    voted:t('Your vote is already in.','आपका मत दर्ज है।')}
  useEffect(()=>{
    clean.current=false
    try{language(localStorage.getItem('galat.lang')==='hi');remember(sessionStorage.getItem(key)||'')}catch{}
    setBase(location.origin+'/classroom')
    const m=location.hash.match(valid)
    if(m)setTarget({teacher:m[1]!=='join',practice:m[1]==='practice',room:m[2]})
    else if(location.hash)setError('invalid')
    const reload=()=>location.reload()
    window.addEventListener('hashchange',reload)
    return ()=>{clean.current=true;ongoing.current?.abort();window.removeEventListener('hashchange',reload)}
  },[])
  useEffect(()=>{document.documentElement.lang=hi?'hi':'en'},[hi])
  function switchTo(on:boolean){language(on);try{localStorage.setItem('galat.lang',on?'hi':'en')}catch{}}
  function stop(){
    setEnded(true);setRoom(undefined);setTarget(undefined)
    if(room?.host||target?.teacher)try{sessionStorage.removeItem(key)}catch{}
    history.replaceState(null,'','/classroom')
  }
  async function send(op:string,val='',silent=false,practice=target?.practice){
    if(waiting.current)return
    if(!silent){waiting.current=true;setBusy(true)}
    ongoing.current?.abort()
    const c=new AbortController()
    ongoing.current=c
    const timer=setTimeout(()=>c.abort(),12000)
    try{
      const response=await fetch('/api/classroom',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...target,op,val,ver:room?.revision,practice}),signal:c.signal})
      const data=await response.json()
      if(clean.current||ongoing.current!==c)return
      if(data.closed||data.error==='ended'){stop();return}
      if(!response.ok){if(data.error==='login'||data.error==='denied')setRoom(undefined);setError(data.error||'offline');retry.current++;return}
      retry.current=0;setError('')
      if(op==='create'){
        history.replaceState(null,'',(practice?'#practice=':'#host=')+data.room)
        if(!practice)try{sessionStorage.setItem(key,data.room)}catch{}
        setTarget({room:data.room,teacher:true,practice})
      }
      setRoom(old=>{
        if(!old||old.revision!==data.revision||old.received!==data.received||old.seats!==data.seats||old.first!==data.first||old.second!==data.second)return data
        return old
      })
    }catch{
      if(!clean.current&&ongoing.current===c){setError('offline');retry.current++}
    }finally{
      clearTimeout(timer)
      if(!silent){waiting.current=false;setBusy(false)}
      if(!clean.current&&ongoing.current===c)setTick(t=>t+1)
    }
  }
  useEffect(()=>{
    if(!target||ended||busy||error==='login'||error==='denied')return
    if(!room&&!target.teacher)return
    if(!room&&error&&error!=='offline')return
    const read=()=>{if(!document.hidden&&!waiting.current)void send('read','',true)}
    const timer=setTimeout(read,room||error==='offline'?Math.min(12000,1600*2**Math.min(3,retry.current))+Math.random()*320:0)
    window.addEventListener('online',read)
    document.addEventListener('visibilitychange',read)
    return ()=>{clearTimeout(timer);window.removeEventListener('online',read);document.removeEventListener('visibilitychange',read)}
  },[target,room,tick,ended,busy,error])
  useEffect(()=>{select(undefined)},[room?.revision])
  const invite=base+'#join='+target?.room
  const local=base.startsWith('http://127.')||base.startsWith('http://localhost')
  const lab=room?.lab??'cart'
  const info=lesson(lab,hi)
  const stage=room?.stage??'lobby'
  const voting=stage==='vote'||stage==='revote'
  const mine=stage==='vote'?room?.first:room?.second
  const host=room?.host
  const btn=(label:string,op:string,disabled=false,val='')=><button className="primary" data-op={op} disabled={disabled||busy} onClick={()=>send(op,val)}>{label} <ArrowRight size={19}/></button>
  const labPicker=<div className="choices">{labs.map(k=><button className="test" key={k} data-lab={k} disabled={busy} aria-pressed={stage==='lobby'&&k===lab} onClick={()=>send('lab',k)}>{lesson(k,hi).name}<span>{stage==='lobby'&&k===lab?'✓':'→'}</span></button>)}</div>
  function enter(){
    const m=address.trim().match(/#join=([\w-]{32})$/)
    if(!m){setError('invalid');return}
    location.hash='join='+m[1]
  }
  return <main className="classroom">
    <Masthead view="class" hi={hi} language={switchTo} online/>
    {error&&!ended&&<div className="alert" role="alert">{errors[error]||errors.invalid} {error==='denied'?<a href="/classroom">{t('My classrooms','मेरी कक्षाएँ')}</a>:target&&error!=='login'&&<button disabled={busy} onClick={()=>send(room||target.teacher?'read':'join')}>{t('Retry','पुनः प्रयास')}</button>}</div>}
    {!room?<section className="entry">
      <div className="intro entryHero"><div className="eyebrow"><UsersRound size={17}/>{t('Live classroom','लाइव कक्षा')}</div>
        <h1>{ended?t('Class dismissed.','कक्षा समाप्त।'):target?.teacher?t('Teacher access','शिक्षक प्रवेश'):target?t('Ready to join?','जुड़ने के लिए तैयार?'):t('One class. Many theories.','एक कक्षा। कई अनुमान।')}</h1>
        <p>{ended?errors.ended:t('Vote in private. Test together. See how many votes changed.','पहले अपना अनुमान चुनें। साथ प्रयोग करें। फिर देखें कितनों की राय बदली।')}</p></div>
      {ended?<a href="/classroom">{t('Back to classrooms','कक्षाओं में वापस जाएँ')} →</a>:target?.teacher&&error==='login'?<Teacher hi={hi} returning previous="" create={null}/>:target?.teacher&&error==='denied'?null:target?
        <section className="notebook"><h2>{target.teacher?t('Rejoining as teacher…','शिक्षक के रूप में जुड़ रहे हैं…'):t('Student seat','विद्यार्थी')}</h2>
          {!target.teacher&&<p>{t('No name required. Use the same browser to rejoin.','नाम की ज़रूरत नहीं। फिर जुड़ने के लिए यही ब्राउज़र रखें।')}</p>}
          {!target.teacher&&btn(t('Join class','कक्षा में जुड़ें'),'join')}
        </section>:
      <>
      <section className="rehearse">
        <div><h2>{t('See it work in one minute','एक मिनट में चलाकर देखें')}</h2>
          <p>{t('Run a practice class with 11 simulated learners. No account. Join from your phone and vote along.','11 नकली विद्यार्थियों के साथ अभ्यास कक्षा चलाएँ। खाता नहीं चाहिए। अपने फ़ोन से जुड़कर वोट भी दें।')}</p></div>
        <button className="primary" data-op="practice" disabled={busy} onClick={()=>send('create','',false,true)}>{t('Start a practice class','अभ्यास कक्षा शुरू करें')} <ArrowRight size={19}/></button>
      </section>
      <div className="entryGrid">
        <Teacher hi={hi} previous={previous} create={btn(busy?t('Opening…','खुल रहा है…'):t('Create classroom','कक्षा बनाएँ'),'create')}/>
        <section className="notebook"><div className="eyebrow"><ScanQrCode/>{t('Learner','विद्यार्थी')}</div><h2>{t('Join a class','कक्षा से जुड़ें')}</h2>
          <p>{t('Scan the teacher’s QR code or paste the invitation here.','शिक्षक का QR कोड स्कैन करें या लिंक यहाँ डालें।')}</p>
          <form onSubmit={e=>{e.preventDefault();enter()}}><input aria-label={t('Invitation','निमंत्रण')} placeholder={t('Paste invitation link','लिंक डालें')} value={address} onChange={e=>write(e.target.value)}/><button className="primary" disabled={!address}>{t('Continue','आगे बढ़ें')} <ArrowRight size={19}/></button></form>
        </section>
      </div></>}
    </section>:<>
      {host&&<div className="hostBar"><a href="/classroom">← {t('My classrooms','मेरी कक्षाएँ')}</a>{room.account&&<Logout hi={hi}/>}</div>}
      {room.practice&&<p className="practiceNote" role="note"><UsersRound size={16}/>{t('Practice class. 11 of these learners are simulated and vote by a fixed script.','अभ्यास कक्षा। इनमें 11 विद्यार्थी नकली हैं और तय तरीके से वोट देते हैं।')}</p>}
      <div className="roomHead"><div><div className="eyebrow">{host?t('TEACHER','शिक्षक'):t('LEARNER','विद्यार्थी')}   /   {t('ROUND','दौर')} {room.round}   /   {labels[stage]}</div><h1>{info.title}</h1></div>
        <div className="count" role="status"><b>{room.seats}</b> {t('joined','जुड़े')}{voting&&<> · <b>{room.received}</b> {t('voted','मत')}</>}</div></div>
      <div className="workspace">
        <div className="stack">
          {host&&(stage==='lobby'||stage==='vote')&&<section className="invite">
            <button type="button" className="qr" aria-label={t('Enlarge QR code','QR कोड बड़ा करें')} onClick={()=>qrDialog.current?.showModal()}><QRCodeSVG value={invite} size={160} level="M" marginSize={4} title={t('Join this classroom','कक्षा में जुड़ें')}/><span><Expand size={14}/>{t('Enlarge','बड़ा करें')}</span></button>
            <dialog className="project" ref={qrDialog} aria-labelledby="scan-title">
              <button className="dismiss" aria-label={t('Close QR code','QR कोड हटाएँ')} onClick={()=>qrDialog.current?.close()}><X/></button>
              <h2 id="scan-title">{t('Scan to join','स्कैन करके जुड़ें')}</h2>
              <QRCodeSVG value={invite} size={520} level="M" marginSize={4} title={t('Join this classroom','कक्षा में जुड़ें')}/>
              <div role="status">{error?errors[error]:room.seats+' '+t('joined','जुड़े')}</div>
            </dialog>
            <div><h2>{t('Invite learners','विद्यार्थी जोड़ें')}</h2>
              <p>{local?t('Local preview. Open another tab here. Phones need a reachable address.','स्थानीय कक्षा। इसी डिवाइस पर नया टैब खोलें। फ़ोन के लिए नेटवर्क लिंक चाहिए।'):t('Scan to join. Share only with your class.','जुड़ने के लिए स्कैन करें। केवल कक्षा में साझा करें।')}</p>
              <button className="play" onClick={async()=>{try{await navigator.clipboard.writeText(invite);copy(true)}catch{window.prompt(t('Copy invite','लिंक कॉपी करें'),invite)}}}><Copy size={15}/>{copied?t('Copied ✓','कॉपी हुआ ✓'):t('Copy invite','लिंक कॉपी करें')}</button>
              <a href={invite} rel="noopener noreferrer" target="_blank">{t('Student tab','विद्यार्थी टैब')} <ExternalLink size={15}/></a></div>
          </section>}
          {room.before&&<div className={'skies'+(room.after?' double':'')}><Galaxy counts={room.before} title={t('First vote','पहला मत')} hi={hi}/>
            {room.after&&<Galaxy counts={room.after} title={t('After the test','प्रयोग के बाद')} hi={hi}/>}</div>}
          <LabBoard lab={lab} mode={room.trial} hi={hi} key={room.round+lab+room.trial+(stage==='test'?room.revision:'')} />
        </div>
        <section className="notebook" data-stage={stage}>
          <div className="steps">{labels[stage]}<div>{Object.keys(labels).map((k,i)=><i key={k} className={i<=Object.keys(labels).indexOf(stage)?'on':''}/>)}</div></div>
          {stage==='lobby'&&host?<><h2>{t('Pick a lab','प्रयोग चुनें')}</h2>{labPicker}{btn(t('Open voting','मतदान शुरू करें'),'open')}</>:<>
          <h2>{stage==='results'?t('What changed?','क्या बदला?'):stage==='revote'?t('Which rule fits now?','अब कौन सा नियम सही है?'):info.name}</h2>
          <p>{room.trial==='base'?info.base:info.hint}</p>
          <div className="choices">{(['a','b'] as Vote[]).map(k=><button key={k} className={'idea '+k} disabled={host||!voting||!!mine||busy||(stage==='revote'&&!room.first)} aria-pressed={voting?(mine||selection)===k:false} onClick={()=>select(k)}><b>{k.toUpperCase()}</b><span>{info[k]}</span></button>)}</div>
          {!host&&voting&&(mine?<div className="insight">{t('Vote saved','मत दर्ज हुआ')} · {mine.toUpperCase()} ✓</div>:stage==='revote'&&!room.first?<p>{t('Watch this round. You missed the first vote.','पहला मत छूट गया। इस दौर को देखें।')}</p>:btn(t('Submit vote','मत दर्ज करें'),'answer',!selection,selection))}
          {!host&&stage!=='results'&&<small aria-live="polite">{voting?t('Only your own choice is visible until the reveal.','नतीजे आने तक केवल अपना मत दिखेगा।'):t('Follow the teacher. This screen updates automatically.','शिक्षक के साथ चलें। स्क्रीन अपने आप बदलेगी।')}</small>}
          {host&&stage==='vote'&&btn(t('Lock & reveal','मतदान रोकें और दिखाएँ'),'reveal',!room.received)}
          {host&&['reveal','test'].includes(stage)&&<>
            <p>{t('Choose a condition for everyone.','पूरी कक्षा के लिए बदलाव चुनें।')}</p>
            <div className="choices">{(['control','split'] as const).map(k=><button className="test" key={k} data-trial={k} disabled={busy} aria-pressed={room.trial===k} onClick={()=>send('test',k)}>{info[k]} ↗</button>)}</div>
            {lab==='cart'&&room.trial==='split'&&<a className="rcInline" href="/#reality" target="_blank" rel="noopener noreferrer">{t('Show Reality Check','वीडियो से जाँचें')} ↗</a>}
            {room.trial==='split'?btn(t('Open second vote','दूसरा मतदान शुरू करें'),'revote'):room.trial==='control'&&<p>{t('Still a tie. Try another test.','अभी भी बराबर। दूसरा प्रयोग करें।')}</p>}</>}
          {host&&stage==='revote'&&btn(t('Reveal results','नतीजे दिखाएँ'),'finish',!room.received)}
          {stage==='results'&&<>
            <div className="insight"><strong>{room.switched} / {room.received} {t('changed their vote','ने अपना मत बदला')}</strong><br/>{t('Only people who voted twice are counted.','केवल दोनों बार मत देने वाले गिने गए हैं।')}</div>
            <p>{info.rule}</p>
            {host&&<><h2>{t('Next round','अगला दौर')}</h2>{labPicker}</>}
          </>}
          </>}
        </section>
      </div>
      <div className="session"><span>{t('Expires','समाप्ति')} {new Date(room.expires).toLocaleTimeString(hi?'hi-IN':'en-IN',{hour:'2-digit',minute:'2-digit'})} · {t('Anonymous seats','गुमनाम सीटें')}</span>
        {host&&(closing?<div><button onClick={()=>confirmClose(false)}>{t('Cancel','रद्द करें')}</button><button data-op="close" disabled={busy} onClick={()=>send('close')}>{t('End & delete votes','समाप्त कर मत मिटाएँ')}</button></div>:<button onClick={()=>confirmClose(true)}>{t('End class','कक्षा समाप्त करें')}</button>)}</div>
    </>}
    <footer><a href="/#lab">← {t('Solo lab','एकल प्रयोग')}</a><span>{t('Galat Universe   /   Classroom','गलत यूनिवर्स   /   कक्षा')}</span></footer>
  </main>
}
