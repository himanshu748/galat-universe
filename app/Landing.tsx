import {useEffect, useRef, useState} from 'react'
import {ArrowRight, ArrowUpRight, Box, Orbit, Play, RotateCcw, TrainFront, Trees, Trophy, CircleCheck, WifiOff, ArrowUp} from 'lucide-react'
import Masthead from './Masthead'
import Offline from './Offline'
import Scene from './Scene'
import type {WelcomeProps} from './Universe'
import {lesson, type Lab} from '../lib/labs'
import {mapLink, readSetting, stamps} from '../lib/navgaon'
import {beliefs, ours, worldLink} from '../lib/galat'
import {idea, paperName} from './galat/stories'

function QuickTest({hi}:{hi:boolean}){
  const t=(en:string,hn:string)=>hi?hn:en
  const [braking,brake]=useState(false)
  const [progress,seek]=useState(1)
  const animation=useRef(0)
  useEffect(()=>()=>cancelAnimationFrame(animation.current),[])
  function run(stop:boolean){
    cancelAnimationFrame(animation.current)
    brake(stop)
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){seek(1);return}
    const start=performance.now()
    seek(0)
    function frame(now:number){
      const p=Math.min(1,Math.max(0,(now-start)/2000))
      seek(p)
      if(p<1)animation.current=requestAnimationFrame(frame)
    }
    animation.current=requestAnimationFrame(frame)
  }
  return <section className="quickTest">
    <div>
      <div className="openingTag"><Orbit/>{t('Try it here','यहीं आज़माएँ')}</div>
      <h2>{t('Will the cart catch the ball?','क्या गेंद ट्रॉली में गिरेगी?')}</h2>
      <p>{t('A cart tosses a ball straight up. Does the ball keep its launch speed or follow the cart? Both ideas predict a catch at steady speed.','ट्रॉली गेंद को सीधा ऊपर उछालती है। क्या गेंद अपनी चाल बनाए रखती है या ट्रॉली का साथ देती है? समान चाल पर दोनों का अनुमान एक ही है।')}</p>
      <div className="trialButtons">
        <button onClick={()=>run(false)} aria-pressed={!braking}><RotateCcw/>{t('Steady speed','समान चाल')}</button>
        <button onClick={()=>run(true)} aria-pressed={braking}><Play/>{t('Hit the brakes','ब्रेक लगाएँ')}</button>
      </div>
      <p role="status">{progress<1?t('In flight…','गेंद हवा में है…'):braking?t('Now the predictions are 1.5 m apart. Which one matches the evidence?','अब अनुमानों में 1.5 मी का अंतर है। कौन सा सबूत से मेल खाता है?'):t('Try braking while the ball is in the air.','गेंद हवा में हो तो ब्रेक लगाकर देखें।')}</p>
      <a href="#reality">{t('Check the video evidence','वीडियो से जाँचें')} <ArrowRight/></a>
    </div>
    <div className="quickScene">
      <Scene trial={braking?'brake':'cruise'} progress={progress} hi={hi}/>
      <div><span><i className="dot"/>{t('Keeps speed','चाल वही')}</span><span><i className="ring"/>{t('Follows cart','ट्रॉली के साथ')}</span></div>
    </div>
  </section>
}

export default function Landing({hi,language}:WelcomeProps){
  const t=(en:string,hn:string)=>hi?hn:en
  const [gravity,setGravity]=useState(0)
  const [earned,setEarned]=useState<Lab[]>([])
  useEffect(()=>{
    setGravity(readSetting())
    setEarned(stamps())
  },[])
  const pins:{id:Lab,icon:typeof Trees,question:string}[]=[
    {id:'cart',icon:TrainFront,question:t('Can a cart catch its own toss?','क्या गेंद ट्रॉली में गिरेगी?')},
    {id:'glide',icon:Trophy,question:t('What stops a sliding puck?','फिसलती गोटी कैसे रुकेगी?')},
    {id:'drop',icon:Trees,question:t('Do heavier balls fall faster?','क्या भारी गेंद पहले गिरेगी?')}
  ]
  const portals=[
    {id:'lab',href:'#lab',name:t('Solo lab','एकल प्रयोग'),desc:t('Pick a theory, change the cart’s motion and test your prediction.','अनुमान चुनें, ट्रॉली की चाल बदलें और अपना अनुमान परखें।')},
    {id:'town',href:mapLink(gravity),name:t('3D Navgaon','3D नवगाँव'),desc:t('Change gravity across three experiments. Collect stamps and challenge a friend.','तीन प्रयोगों का गुरुत्व बदलें। मुहरें जुटाएँ और दोस्त को चुनौती दें।')},
    {id:'video',href:'#reality',name:t('Reality Check','वीडियो जाँच'),desc:t('Track a ball frame by frame in a simulation or your own video. Your clips stay on your device.','सिमुलेशन या अपने वीडियो में हर फ़्रेम पर गेंद की जगह मापें। वीडियो आपके डिवाइस पर ही रहता है।')},
    {id:'room',href:'/classroom',name:t('Live classroom','लाइव कक्षा'),desc:t('Host a class or join by QR code. Vote privately and see how many minds changed.','कक्षा चलाएँ या QR कोड से जुड़ें। गुप्त वोट दें और देखें कितनों की राय बदली।')}
  ]
  return <main className="landing">
    <Masthead view="home" hi={hi} language={language} online openTown={()=>{location.hash=mapLink(gravity)}}/>
    <section className="opening">
      <div className="openingInner">
        <div className="introCopy">
          <div className="openingTag"><Orbit/>{t('Interactive physics playground','खेल-खेल में भौतिकी')}</div>
          <h1>{t('What if your','अगर आपका')}<br/><em>{t('wrong answer','ग़लत जवाब')}</em><br/>{t('were right?','सही होता?')}<svg viewBox="0 0 48 50" aria-hidden="true"><path d="M6 24 14 4M17 32 39 16M21 43 41 42"/></svg></h1>
          <p>{t('Tell Navgaon what you believe. The village will obey your physics, and the morning paper will report the damage.','नवगाँव को बताइए आप क्या मानते हैं। गाँव आपके नियमों से चलेगा और सुबह का अख़बार नुक़सान की ख़बर छापेगा।')}</p>
          <div className="heroLinks">
            <a href="#galat">{t('Make it the law','इसे नियम बनाएँ')} <ArrowRight/></a>
            <a href={mapLink(gravity)}><Box/>{t('Explore in 3D','3D में घूमें')}</a>
          </div>
        </div>
        <nav className="island" aria-label={t('Navgaon experiments','नवगाँव के प्रयोग')}>
          <img src="/navgaon.webp" width="1962" height="801" alt="" fetchPriority="high"/>
          {pins.map(({id,icon:Icon,question})=><a key={id} className={'place '+id} href={'#v1-'+id+'-'+gravity}>
            <strong>{earned.includes(id)?<CircleCheck aria-label={t('Stamp earned','मुहर मिली')}/>:<Icon/>}{lesson(id,hi).name}</strong>
            <span>{question} <ArrowRight/></span>
          </a>)}
        </nav>
      </div>
    </section>
    <section className="clippings">
      <h2>{t('Pick a wrong answer. Read the news.','ग़लत जवाब चुनें। ख़बर पढ़ें।')}</h2>
      <div>{beliefs.map(b=><a key={b} href={worldLink({...ours,[b]:true})}>
        <span>{paperName(hi)}</span>
        <strong>{idea(b,hi).hook}</strong>
        <em>{t('If','अगर')} “{idea(b,hi).name}” <ArrowRight/></em>
      </a>)}</div>
    </section>
    <section className="portals">
      <h2>{t('Choose your adventure','अपना सफ़र चुनें')}</h2>
      <div>{portals.map(({id,name,desc,href})=><a key={id} className={'portal '+id} href={href}>
        <div className="spotArt" aria-hidden="true"/>
        <h3>{name} <ArrowUpRight/></h3>
        <p>{desc}</p>
      </a>)}</div>
    </section>
    <QuickTest hi={hi}/>
    <section className="takeaway">
      <WifiOff/>
      <div><h2>{t('Take the lab offline','प्रयोगशाला अपने साथ ले जाएँ')}</h2>
      <p>{t('Keep the experiments, 3D village and Reality Check in English and Hindi. Live classrooms need an internet connection.','प्रयोग, 3D गाँव और वीडियो जाँच हिंदी व अंग्रेज़ी में सहेजें। लाइव कक्षा के लिए इंटरनेट चाहिए।')}</p></div>
      <Offline hi={hi}/>
    </section>
    <footer><span>Galat Universe</span><a href="#">{t('Back to top','ऊपर जाएँ')} <ArrowUp/></a></footer>
  </main>
}
