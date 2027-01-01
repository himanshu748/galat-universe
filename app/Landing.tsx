import {useEffect, useRef, useState} from 'react'
import {ArrowRight, ArrowUpRight, Box, TrainFront, Trees, Trophy, CircleCheck, WifiOff, ArrowUp} from 'lucide-react'
import Masthead from './Masthead'
import Offline from './Offline'
import type {WelcomeProps} from './Universe'
import {lesson, type Lab} from '../lib/labs'
import {mapLink, readSetting, stamps} from '../lib/navgaon'
import {beliefs, ours, spoken, worldLink, type World} from '../lib/galat'
import {idea, paperName} from './galat/stories'

// Keep offscreen CSS backgrounds out of the first download, without moving the layout.
function useNearbyArt(){
  const section=useRef<HTMLElement>(null)
  const [ready,setReady]=useState(false)
  useEffect(()=>{
    if(!section.current||!('IntersectionObserver' in window)){setReady(true);return}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){
        observer.disconnect()
        setReady(true)
      }
    },{rootMargin:'400px 0px'})
    observer.observe(section.current)
    return ()=>observer.disconnect()
  },[])
  return {ref:section,'data-defer-art':ready?undefined:''}
}

export default function Landing({hi,language}:WelcomeProps){
  const t=(en:string,hn:string)=>hi?hn:en
  const portalArt=useNearbyArt()
  const [gravity,setGravity]=useState(0)
  const [sentence,write]=useState('')
  const [earned,setEarned]=useState<Lab[]>([])
  useEffect(()=>{
    setGravity(readSetting())
    setEarned(stamps())
  },[])
  const pins:{id:Lab,icon:typeof Trees,question:string}[]=[
    {id:'cart',icon:TrainFront,question:t('Will the cart catch the ball?','क्या ट्रॉली गेंद पकड़ लेगी?')},
    {id:'glide',icon:Trophy,question:t('Why does a sliding puck stop?','फिसलती गोटी क्यों रुकती है?')},
    {id:'drop',icon:Trees,question:t('Do heavier balls fall faster?','क्या भारी गेंद पहले गिरेगी?')}
  ]
  const tries:[string,World][]=[
    [t('Heavy things fall faster','भारी चीज़ें जल्दी गिरती हैं'),{...ours,heavy:true}],
    [t('Moving things stop by themselves','चलती चीज़ें अपने आप रुक जाती हैं'),{...ours,fade:true}]
  ]
  function say(text:string){
    spoken.text=text.trim()
    location.hash=spoken.text?'galat':worldLink(tries[0][1])
  }
  const portals=[
    {id:'lab',href:'#lab',name:t('Cart puzzle','ट्रॉली पहेली'),desc:t('A moving cart throws a ball up. Will it catch it? Guess first, then test.','चलती ट्रॉली गेंद ऊपर उछालती है। क्या वह उसे पकड़ लेगी? पहले अंदाज़ा लगाएँ, फिर जाँचें।')},
    {id:'town',href:mapLink(gravity),name:t('3D village','3D गाँव'),desc:t('Visit three small experiments. Make gravity stronger and see what changes.','तीन छोटे प्रयोग देखें। गुरुत्व बढ़ाएँ और देखें क्या बदलता है।')},
    {id:'video',href:'#reality',name:t('Video check','वीडियो जाँच'),desc:t('See which guess the ball really follows. Use our example or your own video.','देखें कि गेंद किस अंदाज़े पर चलती है। हमारा उदाहरण लें या अपना वीडियो।')},
    {id:'room',href:'/classroom',name:t('For classrooms','कक्षा के लिए'),desc:t('Students scan a code and vote on their phones. Then you test the answer together.','विद्यार्थी कोड स्कैन करके फ़ोन से वोट देते हैं। फिर सब साथ मिलकर जवाब जाँचते हैं।')}
  ]
  return <main className="landing">
    <div className="sky">
    <Masthead view="home" hi={hi} language={language} online townHref={mapLink(gravity)}/>
    <section className="opening">
        <div className="introCopy">
          <h1>{t('What if your ','अगर आपका ')}<em>{t('wrong answer','ग़लत जवाब')}<svg viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M206 9C120-3 12 10 7 44c-5 32 92 43 163 41 74-2 126-19 124-45C292 13 214 5 128 12"/></svg></em>{t(' were right?',' सही होता?')}</h1>
          <p>{t('Say how you think things fall or move. A small 3D village will follow your idea, even if it is wrong. Then you find out what is really true.','बताइए कि आपके हिसाब से चीज़ें कैसे गिरती या चलती हैं। एक छोटा 3D गाँव आपकी बात मानेगा, चाहे वह ग़लत हो। फिर आप देखेंगे कि असल में क्या सच है।')}</p>
          <form className="sayIt" onSubmit={e=>{e.preventDefault();say(sentence)}}>
            <input value={sentence} maxLength={140} onChange={e=>write(e.target.value)} aria-label={t('Your idea in your own words','अपने शब्दों में आपका विचार')} placeholder={t('Example: bricks fall faster','जैसे: ईंट जल्दी गिरती है')}/>
            <button aria-label={t('Try it','आज़माएँ')}><span>{t('Try it','आज़माएँ')}</span><ArrowRight/></button>
          </form>
          <div className="heroLinks">
            {tries.map(([text,world])=><a key={text} href={worldLink(world)} onClick={()=>{spoken.text=text}}>“{text}”</a>)}
            <a className="walk" href={mapLink(gravity)}><Box/>{t('Or just look around the village','या बस गाँव घूमें')}</a>
          </div>
        </div>
        <nav className="island" aria-label={t('Navgaon experiments','नवगाँव के प्रयोग')}>
          <picture>
            <source media="(max-width: 600px)" srcSet="/village-840.webp"/>
            <img src="/village.webp" width="1700" height="1095" alt="" fetchPriority="high"/>
          </picture>
          {pins.map(({id,icon:Icon,question})=><a key={id} className={'place '+id} href={'#v1-'+id+'-'+gravity}>
            <strong>{earned.includes(id)?<CircleCheck aria-label={t('Stamp earned','मुहर मिली')}/>:<Icon/>}{lesson(id,hi).name}</strong>
            <span>{question} <ArrowRight/></span>
          </a>)}
        </nav>
    </section>
    </div>
    <ol className="threeSteps" aria-label={t('How it works','यह कैसे चलता है')}>
      {[
        [t('Say your idea','अपनी बात कहें'),t('Right or wrong, both are fine.','सही हो या ग़लत, दोनों चलेगा।')],
        [t('Watch it happen','होते हुए देखें'),t('The village follows your idea and its newspaper tells you what happened.','गाँव आपकी बात मानता है और उसका अख़बार बताता है कि क्या हुआ।')],
        [t('Find out the truth','सच जानें'),t('See how people tested the same idea. Then change your mind or don’t.','देखें कि लोगों ने यही बात कैसे जाँची। फिर राय बदलें या न बदलें।')]
      ].map(([name,text],i)=><li key={name}><b>{i+1}</b><div><strong>{name}</strong><p>{text}</p></div></li>)}
    </ol>
    <section className="clippings">
      <h2>{t('Pick a wrong idea. See what goes wrong.','एक ग़लत बात चुनें। देखें क्या गड़बड़ होती है।')}</h2>
      <div>{beliefs.map(b=><a key={b} href={worldLink({...ours,[b]:true})}>
        <span>{paperName(hi)}</span>
        <em>{t('If','अगर')} “{idea(b,hi).name}”</em>
        <strong>{idea(b,hi).hook}</strong>
        <u>{t('See it happen','होते हुए देखें')} <ArrowRight/></u>
      </a>)}</div>
    </section>
    <section className="portals" {...portalArt}>
      <h2>{t('More to try','और भी आज़माएँ')}</h2>
      <div>{portals.map(({id,name,desc,href})=><a key={id} className={'portal '+id} href={href}>
        <div className="spotArt" aria-hidden="true"/>
        <h3>{name} <ArrowUpRight/></h3>
        <p>{desc}</p>
      </a>)}</div>
    </section>
    <section className="takeaway">
      <WifiOff/>
      <div><h2>{t('Use it without internet','बिना इंटरनेट चलाएँ')}</h2>
      <p>{t('Save the experiments, the 3D village and the video check on your device. Only live classes need internet.','प्रयोग, 3D गाँव और वीडियो जाँच अपने डिवाइस पर सहेजें। इंटरनेट सिर्फ़ लाइव कक्षा के लिए चाहिए।')}</p></div>
      <Offline hi={hi}/>
    </section>
    <footer><span>Galat Universe</span><a href="#">{t('Back to top','ऊपर जाएँ')} <ArrowUp/></a></footer>
  </main>
}
