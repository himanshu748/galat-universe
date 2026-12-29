'use client'
import {useState} from 'react'
import type {Lab} from '../../lib/labs'
import {townMotion} from '../../lib/townMotion'

export function Tara(){
  return <svg width="48" height="48" viewBox="0 0 80 80" aria-hidden="true">
    <circle cx="40" cy="40" r="39" fill="#ffcf78"/>
    <path d="M9 59Q9 11 40 10Q71 8 71 59Q44 86 9 59" fill="#1f3c41"/>
    <circle cx="54" cy="16" r="12" fill="#1f3c41"/>
    <path d="M12 66Q40 44 68 66Q41 93 12 66" fill="#fff9e6"/>
    <path d="M26 59Q40 49 54 59L40 79Z" fill="#038072"/>
    <ellipse cx="40" cy="37" rx="21" ry="22" fill="#c87d50"/>
    <path d="M18 36Q15 14 37 12Q63 11 62 33Q54 30 48 21Q40 33 18 36" fill="#1f3c41"/>
    <g fill="#ffdaa3" stroke="#18303c" strokeWidth="2"><circle cx="30" cy="39" r="8"/><circle cx="50" cy="39" r="8"/><path d="M38 39h4"/></g>
    <g fill="#18303c"><circle cx="31" cy="39" r="2.2"/><circle cx="49" cy="39" r="2.2"/></g>
    <path d="M36 50q4 4 9 0" stroke="#753320" fill="none" strokeWidth="2"/>
    <circle cx="40" cy="32" r="2" fill="#b53220"/>
    <g fill="#ffcf54"><circle cx="19" cy="47" r="3"/><circle cx="61" cy="47" r="3"/></g>
  </svg>
}

type Pose=(setting:number,sec:number,lab:Lab|null)=>void
export default function Scientist({hi,pose,close}:{hi:boolean,pose:Pose,close:()=>void}){
  const t=(a:string,b:string)=>hi?b:a
  const [step,change]=useState(0)
  const [selected,pick]=useState<number>()
  const [attempts,record]=useState(0)
  const [clue,hint]=useState(false)
  const earth=townMotion(9.8,1)
  const strong=townMotion(14.7,.74)
  const questions=[
    {
      title:t('Break the tie','बराबरी तोड़ें'),
      situation:t('On Earth, the tossed ball returns to launch height and the dropped balls land together at 1 s.','पृथ्वी पर उछली गेंद शुरुआती ऊँचाई पर लौटती है और गिरती गेंदें ज़मीन पर पहुँचती हैं। दोनों को 1 सेकंड लगता है।'),
      ask:t('At 1.5× gravity, which happens first?','1.5 गुना गुरुत्व में पहले क्या होगा?'),
      options:[t('Station ball returns','स्टेशन की गेंद लौटेगी'),t('Courtyard balls land','आँगन की गेंदें गिरेंगी'),t('Still a tie','फिर बराबर')],
      right:0,
      clue:t('Gravity shortens the climb as well as the fall at the station. The courtyard height stays fixed.','स्टेशन पर गेंद कम ऊपर जाती है और जल्दी लौटती है। आँगन में ऊँचाई तय है।'),
      reason:t('The toss time scales with 1/g. The drop time scales with 1/√g. At 0.74 s, only the toss has finished.','उछाल का समय 1/g से और गिरने का समय 1/√g से बदलता है। 0.74 सेकंड पर केवल उछाल पूरा हुआ।'),
      result:strong.airtime.toFixed(2)+' s  <  '+strong.fall.toFixed(2)+' s',
      start:()=>pose(0,earth.airtime,null),inspect:()=>pose(2,.74,null)
    },{
      title:t('Two different masses','अलग द्रव्यमान'),
      situation:t('Drop a 1 kg ball and a 2 kg ball from 4.9 m. Gravity is still 1.5×. Ignore air resistance.','4.9 मी से 1 किलो और 2 किलो की गेंद छोड़ें। गुरुत्व 1.5 गुना है। हवा का प्रतिरोध नहीं है।'),
      ask:t('Which reaches the ground first?','पहले ज़मीन पर कौन पहुँचेगी?'),
      options:[t('The lighter ball','हल्की गेंद'),t('The heavier ball','भारी गेंद'),t('They land together','दोनों एक साथ')],
      right:2,
      clue:t('The heavier ball feels twice the force. It also has twice the inertia.','भारी गेंद पर बल दोगुना है। उसका जड़त्व भी दोगुना है।'),
      reason:t('They have the same acceleration. Both still have the same distance to fall at 0.74 s.','दोनों का त्वरण बराबर है। 0.74 सेकंड पर ज़मीन से दोनों की दूरी बराबर है।'),
      result:strong.balls.b.toFixed(2)+' m  =  '+strong.balls.b.toFixed(2)+' m',
      start:()=>pose(2,0,'drop'),inspect:()=>pose(2,.74,'drop' as const)
    },{
      title:t('Across the lane','गली के पार'),
      situation:t('The puck slides horizontally at 2 m/s. There is no friction or air resistance.','गोटी 2 मी/से की चाल से क्षैतिज दिशा में चलती है। घर्षण और हवा का प्रतिरोध नहीं है।'),
      ask:t('At 1.5× gravity, how far does it go in 2 s?','1.5 गुना गुरुत्व में 2 सेकंड में कितनी दूर जाएगी?'),
      options:['2 m','4 m','6 m'],right:1,
      clue:t('Which force could change its horizontal speed?','कौन सा बल इसकी क्षैतिज चाल बदल सकता है?'),
      reason:t('Gravity acts downwards and the lane supports the puck. No horizontal force changes its speed.','गुरुत्व नीचे खींचता है। सतह गोटी को सहारा देती है। क्षैतिज चाल बदलने के लिए कोई बल नहीं है।'),
      result:'2 m/s × 2 s  =  '+townMotion(14.7,2).puck.a+' m',
      start:()=>pose(2,0,'glide'),inspect:()=>pose(2,2,'glide')
    }
  ]
  const q=questions[step]
  const right=q&&selected===q.right
  function answer(i:number){
    pick(i);record(n=>n+1);q.inspect()
  }
  function next(){
    change(step+1);pick(undefined);hint(false)
    if(step===2)pose(2,.74,null)
    else questions[step+1].start()
  }
  return <aside className="notebook scientist">
    <div className="taraLabel"><Tara/><span>{t('Dr Tara','डॉ तारा')}<small>{t('Gravity challenge','गुरुत्व चुनौती')} · {Math.min(step+1,3)} / 3</small></span>
      <button aria-label={t('Close challenge','चुनौती बंद करें')} onClick={close}>×</button>
    </div>
    {q?<><h2>{q.title}</h2><p>{q.situation}</p>
    <p className="askTara">{q.ask}</p>
    {!right&&<div className="choices">{q.options.map((option,i)=><button key={i} className="test" data-answer={i} aria-pressed={selected===i} onClick={()=>answer(i)}>{option} <span>→</span></button>)}</div>}
    {selected===undefined&&!clue&&<button className="tip" onClick={()=>hint(true)}>{t('Give me a clue','संकेत दें')}</button>}
    {(clue||selected!==undefined)&&<div className="insight" role="status">
      {selected!==undefined&&<strong>{right?t('Exactly!','बिल्कुल सही!'):t('Look again.','फिर देखें।')}</strong>}
      {right&&<div className="taraMath">{q.result}</div>}
      {right?q.reason:' '+q.clue}
    </div>}
    {selected!==undefined&&<button className="tip" onClick={q.inspect}>{t('Freeze the experiment','प्रयोग रोककर देखें')}</button>}
    {right&&<button className="primary" data-next onClick={next}>{step===2?t('Finish','पूरा करें'):t('Next question','अगला सवाल')} →</button>}
    </>:<><h2>{t('Three discoveries','तीन खोजें')}</h2>
      <div className="taraMath">{t('Attempts','प्रयास')} · {attempts}</div>
      <p>{t('A higher gravity shortens both flights by different amounts. The frictionless puck travels just as far. Try the same comparison at 1.25×.','ज़्यादा गुरुत्व से दोनों उड़ानों का समय अलग-अलग घटता है। बिना घर्षण की गोटी उतनी ही दूर जाती है। अब 1.25 गुना गुरुत्व आज़माएँ।')}</p>
      <button className="primary" onClick={close}>{t('Back to the town','गाँव में लौटें')} →</button>
    </>}
  </aside>
}
