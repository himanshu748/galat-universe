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
    lobby:t('Waiting to start','शुरू होने का इंतज़ार'),vote:t('First vote','पहला वोट'),reveal:t('First results','पहले नतीजे'),
    test:t('Test','जाँच'),revote:t('Vote again','फिर वोट दें'),results:t('Results','नतीजे')}
  const errors:Record<string,string>={
    host_limit:t('You already have three classes open. End one first.','आपकी तीन कक्षाएँ पहले से खुली हैं। पहले एक समाप्त करें।'),
    login:t('Sign in with the teacher account that started this class.','जिस शिक्षक खाते से यह कक्षा शुरू हुई, उसी से साइन इन करें।'),
    offline:t('We can’t reach the class. Check your internet and try again.','कक्षा से संपर्क नहीं हुआ। इंटरनेट जाँचकर फिर कोशिश करें।'),
    denied:t('This class was opened in another browser. Go back to that one or use the student link.','यह कक्षा किसी और ब्राउज़र में खुली थी। उसी में लौटें या विद्यार्थी लिंक लें।'),
    ended:t('This class is over.','यह कक्षा समाप्त हो चुकी है।'),
    busy:t('All practice classes are busy. Try again in a few minutes.','सभी अभ्यास कक्षाएँ व्यस्त हैं। कुछ मिनट बाद कोशिश करें।'),
    full:t('This class is full.','यह कक्षा भर चुकी है।'),
    locked:t('Voting has stopped. You can join when the next round starts.','वोटिंग बंद है। अगले दौर में जुड़ें।'),
    stale:t('The class moved on. Catching up…','कक्षा आगे बढ़ गई। अपडेट हो रहा है…'),
    invalid:t('That link doesn’t look right. Check it and try again.','लिंक ठीक नहीं लग रहा। जाँचकर फिर कोशिश करें।'),
    voted:t('You have already voted.','आप वोट दे चुके हैं।')}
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
    {error&&!ended&&<div className="alert" role="alert">{errors[error]||errors.invalid} {error==='denied'?<a href="/classroom">{t('My classes','मेरी कक्षाएँ')}</a>:target&&error!=='login'&&<button disabled={busy} onClick={()=>send(room||target.teacher?'read':'join')}>{t('Retry','पुनः प्रयास')}</button>}</div>}
    {!room?<section className="entry">
      <div className="intro entryHero"><div className="eyebrow"><UsersRound size={17}/>{t('For classrooms','कक्षा के लिए')}</div>
        <h1>{ended?t('Class dismissed.','कक्षा समाप्त।'):target?.teacher?t('Teacher','शिक्षक'):target?t('Ready to join?','जुड़ने के लिए तैयार?'):t('Learn it together in class','कक्षा में साथ मिलकर सीखें')}</h1>
        <p>{ended?errors.ended:target&&!target.teacher?t('Vote on your phone, watch the test together and then vote again.','अपने फ़ोन से वोट दें, साथ में जाँच देखें और फिर दोबारा वोट दें।'):t('Students vote on their phones. You test the answer together on the big screen. Then everyone votes again.','विद्यार्थी अपने फ़ोन से वोट देते हैं। आप बड़ी स्क्रीन पर साथ मिलकर जवाब जाँचते हैं। फिर सब दोबारा वोट देते हैं।')}</p></div>
      {ended?<a href="/classroom">{t('Back','वापस जाएँ')} →</a>:target?.teacher&&error==='login'?<Teacher hi={hi} returning previous="" create={null}/>:target?.teacher&&error==='denied'?null:target?
        <section className="notebook"><h2>{target.teacher?t('Opening your class…','आपकी कक्षा खुल रही है…'):t('Join as a student','विद्यार्थी के रूप में जुड़ें')}</h2>
          {!target.teacher&&<p>{t('You don’t need a name or an account.','नाम या खाता नहीं चाहिए।')}</p>}
          {!target.teacher&&btn(t('Join class','कक्षा में जुड़ें'),'join')}
        </section>:
      <>
      <section className="rehearse">
        <div><h2>{t('New here? Try a pretend class','पहली बार? एक अभ्यास कक्षा आज़माएँ')}</h2>
          <p>{t('You are the teacher and 11 pretend students vote. It takes a few minutes and needs no account.','आप शिक्षक हैं और 11 नकली विद्यार्थी वोट देते हैं। कुछ मिनट लगते हैं और खाता नहीं चाहिए।')}</p></div>
        <button className="primary" data-op="practice" disabled={busy} onClick={()=>send('create','',false,true)}>{t('Start a practice class','अभ्यास कक्षा शुरू करें')} <ArrowRight size={19}/></button>
      </section>
      <div className="entryGrid">
        <Teacher hi={hi} previous={previous} create={btn(busy?t('Opening…','खुल रहा है…'):t('Start a class','कक्षा शुरू करें'),'create')}/>
        <section className="notebook"><div className="eyebrow"><ScanQrCode/>{t('Student','विद्यार्थी')}</div><h2>{t('Join a class','कक्षा से जुड़ें')}</h2>
          <p>{t('Scan the code on your teacher’s screen. Or paste the link here.','शिक्षक की स्क्रीन पर दिख रहा कोड स्कैन करें। या लिंक यहाँ डालें।')}</p>
          <form onSubmit={e=>{e.preventDefault();enter()}}><input aria-label={t('Invitation','निमंत्रण')} placeholder={t('Paste the class link','कक्षा का लिंक डालें')} value={address} onChange={e=>write(e.target.value)}/><button className="primary" disabled={!address}>{t('Continue','आगे बढ़ें')} <ArrowRight size={19}/></button></form>
        </section>
      </div></>}
    </section>:<>
      {host&&<div className="hostBar"><a href="/classroom">← {t('My classes','मेरी कक्षाएँ')}</a>{room.account&&<Logout hi={hi}/>}</div>}
      {room.practice&&<p className="practiceNote" role="note"><UsersRound size={16}/>{t('Practice class. 11 of these students are simulated and always vote the same way.','अभ्यास कक्षा। इनमें 11 विद्यार्थी नकली हैं और हर बार एक ही तरह वोट देते हैं।')}</p>}
      <div className="roomHead"><div><div className="eyebrow">{host?t('TEACHER','शिक्षक'):t('STUDENT','विद्यार्थी')}   /   {t('ROUND','दौर')} {room.round}   /   {labels[stage]}</div><h1>{info.title}</h1></div>
        <div className="count" role="status"><b>{room.seats}</b> {t('joined','जुड़े')}{voting&&<> · <b>{room.received}</b> {t('voted','वोट')}</>}</div></div>
      <div className="workspace">
        <div className="stack">
          {host&&(stage==='lobby'||stage==='vote')&&<section className="invite">
            <button type="button" className="qr" aria-label={t('Make the code bigger','कोड बड़ा करें')} onClick={()=>qrDialog.current?.showModal()}><QRCodeSVG value={invite} size={160} level="M" marginSize={4} title={t('Join this classroom','कक्षा में जुड़ें')}/><span><Expand size={14}/>{t('Enlarge','बड़ा करें')}</span></button>
            <dialog className="project" ref={qrDialog} aria-labelledby="scan-title">
              <button className="dismiss" aria-label={t('Close','बंद करें')} onClick={()=>qrDialog.current?.close()}><X/></button>
              <h2 id="scan-title">{t('Scan to join','स्कैन करके जुड़ें')}</h2>
              <QRCodeSVG value={invite} size={520} level="M" marginSize={4} title={t('Join this classroom','कक्षा में जुड़ें')}/>
              <div role="status">{error?errors[error]:room.seats+' '+t('joined','जुड़े')}</div>
            </dialog>
            <div><h2>{t('Bring your students in','विद्यार्थियों को जोड़ें')}</h2>
              <p>{local?t('This copy runs on your computer only. Open the student page in another tab.','यह कॉपी सिर्फ़ आपके कंप्यूटर पर चलती है। विद्यार्थी पेज दूसरे टैब में खोलें।'):t('Ask them to point their phone camera at this code.','उनसे कहें कि फ़ोन का कैमरा इस कोड पर करें।')}</p>
              <button className="play" onClick={async()=>{try{await navigator.clipboard.writeText(invite);copy(true)}catch{window.prompt(t('Copy the link','लिंक कॉपी करें'),invite)}}}><Copy size={15}/>{copied?t('Copied ✓','कॉपी हुआ ✓'):t('Copy the link','लिंक कॉपी करें')}</button>
              <a href={invite} rel="noopener noreferrer" target="_blank">{t('Open as a student','विद्यार्थी की तरह खोलें')} <ExternalLink size={15}/></a></div>
          </section>}
          {room.before&&<div className={'skies'+(room.after?' double':'')}><Galaxy counts={room.before} title={t('First vote','पहला वोट')} hi={hi}/>
            {room.after&&<Galaxy counts={room.after} title={t('After the test','जाँच के बाद')} hi={hi}/>}</div>}
          <LabBoard lab={lab} mode={room.trial} hi={hi} key={room.round+lab+room.trial+(stage==='test'?room.revision:'')} />
        </div>
        <section className="notebook" data-stage={stage}>
          <div className="steps">{labels[stage]}<div>{Object.keys(labels).map((k,i)=><i key={k} className={i<=Object.keys(labels).indexOf(stage)?'on':''}/>)}</div></div>
          {stage==='lobby'&&host?<><h2>{t('Pick an experiment','प्रयोग चुनें')}</h2>{labPicker}{btn(t('Start voting','वोटिंग शुरू करें'),'open')}</>:<>
          <h2>{stage==='results'?t('Who changed their mind?','किसकी राय बदली?'):stage==='revote'?t('What do you think now?','अब आप क्या सोचते हैं?'):info.name}</h2>
          <p>{room.trial==='base'?info.base:info.hint}</p>
          <div className="choices">{(['a','b'] as Vote[]).map(k=><button key={k} className={'idea '+k} disabled={host||!voting||!!mine||busy||(stage==='revote'&&!room.first)} aria-pressed={voting?(mine||selection)===k:false} onClick={()=>select(k)}><b>{k.toUpperCase()}</b><span>{info[k]}</span></button>)}</div>
          {!host&&voting&&(mine?<div className="insight">{t('Your vote is in','आपका वोट मिल गया')} · {mine.toUpperCase()} ✓</div>:stage==='revote'&&!room.first?<p>{t('You joined after the first vote, so just watch this round.','आप पहले वोट के बाद जुड़े, इसलिए यह दौर बस देखें।')}</p>:btn(t('Send my vote','मेरा वोट भेजें'),'answer',!selection,selection))}
          {!host&&stage!=='results'&&<small aria-live="polite">{voting?t('Nobody else can see what you picked.','आपने क्या चुना, यह कोई और नहीं देख सकता।'):t('Watch your teacher’s screen. This one changes by itself.','शिक्षक की स्क्रीन देखें। यह अपने आप बदलेगी।')}</small>}
          {host&&stage==='vote'&&btn(t('Stop voting and show results','वोटिंग रोकें और नतीजे दिखाएँ'),'reveal',!room.received)}
          {host&&['reveal','test'].includes(stage)&&<>
            <p>{t('Pick a test to run for the whole class.','पूरी कक्षा के लिए एक जाँच चुनें।')}</p>
            <div className="choices">{(['control','split'] as const).map(k=><button className="test" key={k} data-trial={k} disabled={busy} aria-pressed={room.trial===k} onClick={()=>send('test',k)}>{info[k]} ↗</button>)}</div>
            {lab==='cart'&&room.trial==='split'&&<a className="rcInline" href="/#reality" target="_blank" rel="noopener noreferrer">{t('Show the video check','वीडियो जाँच दिखाएँ')} ↗</a>}
            {room.trial==='split'?btn(t('Let them vote again','फिर से वोट करने दें'),'revote'):room.trial==='control'&&<p>{t('A and B still look the same. Try the other test.','A और B अब भी एक जैसे हैं। दूसरी जाँच करें।')}</p>}</>}
          {host&&stage==='revote'&&btn(t('Show the results','नतीजे दिखाएँ'),'finish',!room.received)}
          {stage==='results'&&<>
            <div className="insight"><strong>{room.switched} / {room.received} {t('changed their mind','ने राय बदली')}</strong><br/>{t('We count only students who voted both times.','सिर्फ़ दोनों बार वोट देने वाले गिने गए हैं।')}</div>
            <p>{info.rule}</p>
            {host&&<><h2>{t('Next round','अगला दौर')}</h2>{labPicker}</>}
          </>}
          </>}
        </section>
      </div>
      <div className="session"><span>{t('Open until','समय सीमा')} {new Date(room.expires).toLocaleTimeString(hi?'hi-IN':'en-IN',{hour:'2-digit',minute:'2-digit'})} · {t('No names are saved','नाम सहेजे नहीं जाते')}</span>
        {host&&(closing?<div><button onClick={()=>confirmClose(false)}>{t('Cancel','रद्द करें')}</button><button data-op="close" disabled={busy} onClick={()=>send('close')}>{t('Yes, end it and delete the votes','हाँ, समाप्त करें और वोट मिटाएँ')}</button></div>:<button onClick={()=>confirmClose(true)}>{t('End class','कक्षा समाप्त करें')}</button>)}</div>
    </>}
    <footer><a href="/#lab">← {t('Cart puzzle','ट्रॉली पहेली')}</a><span>{t('Galat Universe','गलत यूनिवर्स')}</span></footer>
  </main>
}
