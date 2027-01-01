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
      title:t('Who is first?','पहले कौन?'),
      situation:t('At the station a ball is thrown up. In the courtyard two balls are dropped. On Earth they all come down after 1 second.','स्टेशन पर एक गेंद ऊपर उछाली जाती है। आँगन में दो गेंदें छोड़ी जाती हैं। पृथ्वी पर सब 1 सेकंड में नीचे आती हैं।'),
      ask:t('Now make gravity one and a half times stronger. What comes down first?','अब गुरुत्व डेढ़ गुना करें। पहले क्या नीचे आएगा?'),
      options:[t('The thrown ball','उछाली हुई गेंद'),t('The dropped balls','छोड़ी हुई गेंदें'),t('All at once','सब एक साथ')],
      right:0,
      clue:t('Stronger gravity also stops the thrown ball from going as high. The dropped balls still start from the same roof.','ज़्यादा गुरुत्व में उछली गेंद उतनी ऊपर भी नहीं जाती। छोड़ी हुई गेंदें उसी छत से गिरती हैं।'),
      reason:t('The thrown ball doesn’t go as high now, so it is back first. The dropped balls still have the whole way to fall.','उछली गेंद अब उतनी ऊपर नहीं जाती, इसलिए पहले लौटती है। छोड़ी हुई गेंदों को पूरी ऊँचाई से गिरना है।'),
      result:strong.airtime.toFixed(2)+(hi?' से, फिर ':' s, then ')+strong.fall.toFixed(2)+(hi?' से':' s'),
      start:()=>pose(0,earth.airtime,null),inspect:()=>pose(2,.74,null)
    },{
      title:t('Heavy and light','भारी और हल्की'),
      situation:t('Drop a 1 kg ball and a 2 kg ball from the same roof. Gravity is still strong. There is no air.','एक ही छत से 1 किलो और 2 किलो की गेंद छोड़ें। गुरुत्व अब भी ज़्यादा है। हवा नहीं है।'),
      ask:t('Which one lands first?','पहले कौन गिरेगी?'),
      options:[t('The lighter ball','हल्की गेंद'),t('The heavier ball','भारी गेंद'),t('They land together','दोनों एक साथ')],
      right:2,
      clue:t('The heavier ball is pulled twice as hard. It is also twice as hard to get moving.','भारी गेंद पर खिंचाव दोगुना है। उसे चलाना भी दोगुना मुश्किल है।'),
      reason:t('Heavy or light, they fall the same way. Here both are at the same height.','भारी हो या हल्की, दोनों एक जैसी गिरती हैं। यहाँ दोनों एक ही ऊँचाई पर हैं।'),
      result:strong.balls.b.toFixed(2)+' m  =  '+strong.balls.b.toFixed(2)+' m',
      start:()=>pose(2,0,'drop'),inspect:()=>pose(2,.74,'drop' as const)
    },{
      title:t('The sliding puck','फिसलती गोटी'),
      situation:t('A puck slides 2 metres every second on perfectly smooth ground. There is no air.','एकदम चिकनी ज़मीन पर गोटी हर सेकंड 2 मीटर फिसलती है। हवा नहीं है।'),
      ask:t('Gravity is still strong. How far does it go in 2 seconds?','गुरुत्व अब भी ज़्यादा है। वह 2 सेकंड में कितनी दूर जाएगी?'),
      options:['2 m','4 m','6 m'],right:1,
      clue:t('Gravity pulls down. Does that slow down something moving sideways?','गुरुत्व नीचे खींचता है। क्या इससे आगे बढ़ती चीज़ धीमी होती है?'),
      reason:t('Gravity only pulls down and the ground holds the puck up. Nothing slows it, so it goes 4 metres as before.','गुरुत्व बस नीचे खींचता है और ज़मीन गोटी को थामे रहती है। उसे कुछ धीमा नहीं करता, इसलिए वह पहले की तरह 4 मीटर जाती है।'),
      result:'2 × 2 m  =  '+townMotion(14.7,2).puck.a+' m',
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
    <div className="taraLabel"><Tara/><span>{t('Dr Tara','डॉ तारा')}<small>{t('Quiz','क्विज़')} · {Math.min(step+1,3)} / 3</small></span>
      <button aria-label={t('Close the quiz','क्विज़ बंद करें')} onClick={close}>×</button>
    </div>
    {q?<><h2>{q.title}</h2><p>{q.situation}</p>
    <p className="askTara">{q.ask}</p>
    {!right&&<div className="choices">{q.options.map((option,i)=><button key={i} className="test" data-answer={i} aria-pressed={selected===i} onClick={()=>answer(i)}>{option} <span>→</span></button>)}</div>}
    {selected===undefined&&!clue&&<button className="tip" onClick={()=>hint(true)}>{t('Give me a hint','संकेत दें')}</button>}
    {(clue||selected!==undefined)&&<div className="insight" role="status">
      {selected!==undefined&&<strong>{right?t('Yes!','हाँ, सही!'):t('Not quite. Look again.','ऐसा नहीं है। फिर देखें।')}</strong>}
      {right&&<div className="taraMath">{q.result}</div>}
      {right?q.reason:' '+q.clue}
    </div>}
    {selected!==undefined&&<button className="tip" onClick={q.inspect}>{t('Show me that moment','वह पल दिखाएँ')}</button>}
    {right&&<button className="primary" data-next onClick={next}>{step===2?t('Finish','पूरा करें'):t('Next question','अगला सवाल')} →</button>}
    </>:<><h2>{t('Quiz done!','क्विज़ पूरा!')}</h2>
      <div className="taraMath">{t('Tries','कोशिशें')} · {attempts}</div>
      <p>{t('Strong gravity brings things down sooner. It doesn’t care if they are heavy or light and it doesn’t slow a sliding puck on smooth ground.','ज़्यादा गुरुत्व चीज़ों को जल्दी नीचे लाता है। उसे फ़र्क नहीं पड़ता कि वे भारी हैं या हल्की। चिकनी ज़मीन पर फिसलती गोटी उससे धीमी नहीं होती।')}</p>
      <button className="primary" onClick={close}>{t('Back to the village','गाँव में लौटें')} →</button>
    </>}
  </aside>
}
