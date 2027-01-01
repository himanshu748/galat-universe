'use client'
import {useEffect,useRef,useState} from 'react'
import {compare,example,exportReport,type Mark,type Point} from '../lib/reality'
import Bench from './Bench'
import {locate,readFrame,type Pixels} from '../lib/marker'

type Source='synthetic-brake'|'synthetic-steady'|'local-video'
const standard={width:1120,height:560,last:42}
const modes:Source[]=['synthetic-brake','synthetic-steady']
export default function Reality({hi}:{hi:boolean}){
  const t=(en:string,hn:string)=>hi?hn:en
  const [source,setSource]=useState<Source>('synthetic-brake')
  const [url,setUrl]=useState('')
  const [error,fail]=useState(false)
  const [meta,size]=useState(standard)
  const [marks,update]=useState<Mark[]>(()=>example().marks)
  const [cm,setCm]=useState(100)
  const [fps,rate]=useState(30)
  const [precision,tolerance]=useState(3)
  const [frame,at]=useState(42)
  const [pending,seeking]=useState(false)
  const [playing,play]=useState(false)
  const [revealed,reveal]=useState(false)
  const [cursor,point]=useState<Point>()
  const reference=useRef<Pixels|null>(null)
  const [suggestions,suggest]=useState<Point[]|null>()
  const movie=useRef<HTMLVideoElement>(null)
  const picker=useRef<HTMLInputElement>(null)
  const demo=source!=='local-video'
  const {width:w,height:h,last}=meta
  const input={cm,fps,precision,marks}
  const data=compare(input)
  const n=marks.length
  const pairs=Math.max(0,Math.floor((n-5)/2))
  const ready=!!data&&pairs>=3&&n%2===1
  const show=ready&&revealed
  const current=data?.rows.find(row=>row.seen.frame===frame)
  const predicting=show&&current
  const [one,two,pre,,ball]=marks
  const paired=n>=5&&n%2===1
  const expected=n<5?n:paired?5:6
  const lastMark=marks.at(-1)
  const lockFrame=expected===4||expected===6
  const blocked=error||playing||pending||show
  const scaleBad=!!two&&Math.abs(two.x-one.x)<Math.max(12,precision*4)
  const badTime=(expected===3&&frame<pre.frame+3)||(expected===5&&frame<=lastMark!.frame)
  const step=n<2?1:n<5?2:show?4:3
  const hints=[
    t('Tap one end of the ruler in your video.','वीडियो में पैमाने के एक सिरे पर टैप करें।'),
    t('Tap the other end. Then type how long the ruler is.','दूसरे सिरे पर टैप करें। फिर लिखें कि पैमाना कितना लंबा है।'),
    t('Go to a moment before the throw. Tap one spot on the cart.','उछालने से पहले के पल पर जाएँ। ट्रॉली की एक जगह पर टैप करें।'),
    t('Go to the moment of the throw. Tap the same spot on the cart.','उछालने के पल पर जाएँ। ट्रॉली की उसी जगह पर टैप करें।'),
    t('Now tap the middle of the ball.','अब गेंद के बीच में टैप करें।'),
    t('Go a little further. Tap the same spot on the cart.','थोड़ा आगे जाएँ। ट्रॉली की उसी जगह पर टैप करें।'),
    t('Now tap the middle of the ball.','अब गेंद के बीच में टैप करें।')]
  const settingsOK=cm>0&&cm<=100000&&precision>=1&&precision<=w/4&&fps>=1&&fps<=240
  useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url])
  useEffect(()=>{
    if(!playing||!demo)return
    const start=performance.now()
    const tick=window.setInterval(()=>{
      const f=Math.min(last,Math.floor((performance.now()-start)*.012))
      at(f)
      if(f===last)play(false)
    },35)
    return ()=>clearInterval(tick)
  },[playing,demo,last])
  function move(next:number){
    if(!Number.isFinite(next))return
    const f=Math.max(0,Math.min(last,Math.round(next)))
    play(false);point(undefined);suggest(undefined);at(f)
    const el=movie.current
    if(!demo&&el&&el.readyState>=1&&Number.isFinite(el.duration)){
      el.pause()
      if(Math.abs(el.currentTime-f/fps)>.00001){seeking(true);el.currentTime=f/fps}
    }
  }
  function change(mode:Source,file?:File){
    if(mode==='local-video'&&!file)return
    reference.current=null;suggest(undefined);setSource(mode);setUrl(file?URL.createObjectURL(file):'')
    fail(false);play(false);seeking(!!file);reveal(false);point(undefined)
    size(standard);rate(30);tolerance(3);setCm(100);at(file?0:42)
    update(file?[]:example(mode==='synthetic-brake').marks)
  }
  function clear(){
    reference.current=null;update([]);reveal(false);move(0)
  }
  function undo(){
    if(!lastMark)return
    if(n<=5)reference.current=null
    reveal(false);update(marks.slice(0,-1));move(lastMark.frame)
  }
  function mark(p:Point){
    if(blocked||badTime||scaleBad||!settingsOK||n>=65)return
    suggest(undefined)
    if(expected===4&&movie.current)reference.current=readFrame(movie.current)
    update([...marks,{x:Math.round(p.x),y:Math.round(p.y),frame}])
    point(undefined)
  }
  function findPair(){
    const ref=reference.current
    const next=movie.current&&readFrame(movie.current)
    if(!ref||!next)return suggest(null)
    const cart=locate(ref,next,marks[3],w,h)
    const ball=locate(ref,next,marks[4],w,h)
    if(!cart||!ball||Math.hypot(cart.x-ball.x,cart.y-ball.y)<Math.max(w,h)/80)return suggest(null)
    suggest([cart,ball])
  }
  function acceptPair(){
    if(!suggestions||badTime||blocked||!paired)return
    update([...marks,...suggestions.map(p=>({...p,frame,assisted:true}))])
    suggest(undefined)
  }
  function report(){
    const record=exportReport(input,source,w,h)
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}))
    link.download='galat-'+source+'.json'
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
  const labels=[t('Ruler','पैमाना'),t('The throw','उछाल'),t('Follow the ball','गेंद का पीछा'),t('Answer','जवाब')]
  const radius=Math.max(w/75,h/80)
  const line=radius/5
  const colour=(i:number)=>i<2?'#704c13':i===2||i%2===1?'#102f39':'#3f3694'
  const table=data&&show&&<details className="rcTable board"><summary>{t('All the measurements','सारे माप')}</summary>
    <div className="scene-top"><button onClick={report}>{t('Save','सहेजें')} ↓</button></div>
    <div className="rcScroll">
      <table><caption>{t('How far forward the ball went, in metres. Tap a frame to see that moment.','गेंद कितनी आगे गई, मीटर में। वह पल देखने के लिए फ़्रेम पर टैप करें।')}</caption>
        <thead><tr>{[t('Frame','फ़्रेम'),t('Time','समय')+' (s)',t('Ball','गेंद'),'A','B',t('A is off by','A में अंतर'),t('B is off by','B में अंतर')].map(k=><th key={k}>{k}</th>)}</tr></thead>
        <tbody>{data.rows.map(row=><tr key={row.seen.frame} className={frame===row.seen.frame?'active':''}>
          <td><button onClick={()=>{move(row.seen.frame);document.getElementById('rc-stage')?.scrollIntoView({block:'center'})}}>{row.seen.frame} ↗</button></td>
          <td>{row.seconds.toFixed(3)}</td>
          {[row.seen.x-ball.x,row.a-ball.x,row.b-ball.x,row.errA,row.errB].map((v,i)=><td key={i}>{(v/data.pxPerMetre).toFixed(3)}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <p>{t('Guess A uses the cart’s speed just before the throw. Guess B stays above the cart. We only compare how far forward the ball is, not how high.','A उछाल से ठीक पहले की ट्रॉली की चाल लेता है। B ट्रॉली के ऊपर रहता है। हम सिर्फ़ यह मिलाते हैं कि गेंद कितनी आगे है, कितनी ऊँची नहीं।')}</p>
    <small>{t('We only name a winner when there are at least three marked moments, the two guesses are clearly apart in two of them and one guess fits every time. A shaky or tilted camera can still spoil the result.','विजेता तभी बताते हैं जब कम से कम तीन पल चुने गए हों, उनमें से दो में दोनों अंदाज़े साफ़ अलग हों और एक अंदाज़ा हर बार मेल खाए। हिलता या तिरछा कैमरा नतीजा बिगाड़ सकता है।')}</small>
  </details>
  return <div className="rc">
    <div className="tourTop"><a href="#lab">{t('← Cart puzzle','← ट्रॉली पहेली')}</a>
</div>
    <div className="intro"><h1>{t('Video check','वीडियो जाँच')}</h1>
      <p>{t('A cart throws a ball, then brakes. Does the ball stop too? Here you can check with a video.','ट्रॉली गेंद उछालकर ब्रेक लगाती है। क्या गेंद भी रुकती है? यहाँ वीडियो से जाँचें।')}</p></div>
    <div className="rcSources">
      {modes.map((mode,i)=><button key={mode} aria-pressed={source===mode} onClick={()=>change(mode)}>{i?t('Cart keeps going','ट्रॉली चलती रहे'):t('Cart brakes','ट्रॉली रुके')}</button>)}
      <button className="rcImport" aria-pressed={!demo} onClick={()=>picker.current?.click()}>{t('Use my video','मेरा वीडियो')} ↑</button>
      <input hidden ref={picker} type="file" accept="video/*" onChange={e=>{
        const file=e.target.files?.[0];if(file)change('local-video',file);e.target.value=''
      }}/>
    </div>
    <div className="workspace">
      <section className="board rcBoard">
        <div className="scene-top"><b>{demo?t('Example (computer model)','उदाहरण (कंप्यूटर मॉडल)'):t('Your video','आपका वीडियो')}</b></div>
        <div id="rc-stage" className={'rcStage'+(blocked?'':' marking')} style={{aspectRatio:w+'/'+h}}>
          {!demo&&<video src={url} ref={movie} key={url} muted playsInline preload="auto"
            onError={()=>{fail(true);seeking(false);play(false)}}
            onLoadedMetadata={e=>{
              const v=e.currentTarget
              if(!Number.isFinite(v.duration)||v.duration<=0||!v.videoWidth){fail(true);seeking(false);return}
              size({width:v.videoWidth,height:v.videoHeight,last:Math.max(0,Math.ceil(v.duration*fps)-1)})
              tolerance(Math.max(2,Math.round(v.videoWidth/350)))
            }}
            onLoadedData={()=>seeking(false)} onSeeked={()=>seeking(false)}
            onTimeUpdate={e=>{if(playing)at(Math.min(last,Math.round(e.currentTarget.currentTime*fps)))}}
            onEnded={()=>{play(false);move(last)}}/>}
          <svg className="rcOverlay" viewBox={'0 0 '+w+' '+h} tabIndex={blocked?-1:0}
            aria-label={t('Position marker. Use arrow keys to move, Shift for larger steps, Enter to mark.','निशान लगाने के लिए तीर कुंजियाँ, बड़े कदम के लिए Shift और पुष्टि के लिए Enter।')}
            onClick={e=>{
              const matrix=e.currentTarget.getScreenCTM()
              if(!matrix)return
              const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
              if(p.x>=0&&p.y>=0&&p.x<=w&&p.y<=h)mark(p)
            }}
            onKeyDown={e=>{
              if(blocked)return
              const c=cursor??{x:w/2,y:h/2}
              if(e.key==='Enter'){e.preventDefault();mark(c);return}
              if(!e.key.startsWith('Arrow'))return
              e.preventDefault()
              const d=e.shiftKey?10:1
              point({x:Math.max(0,Math.min(w,c.x+(e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0))),y:Math.max(0,Math.min(h,c.y+(e.key==='ArrowDown'?d:e.key==='ArrowUp'?-d:0)))})
            }}>
            {demo&&<Bench frame={frame} brake={source==='synthetic-brake'} hi={hi}/>}
            {!error&&!pending&&<>
              {two&&<path d={'M'+one.x+' '+one.y+'L'+two.x+' '+two.y} stroke="#654317" strokeDasharray={line*2+' '+line} strokeWidth={line}/>}
              {show&&data&&(['a','b'] as const).map((k,i)=><g key={k} stroke={i?'#c54216':'#1859cd'} fill="none" strokeWidth={line*1.25}>
                <path d={'M'+ball.x+' '+ball.y+data.rows.map(row=>'L'+row[k]+' '+row.seen.y).join('')} strokeDasharray={i?line*3+' '+line*2:undefined}/>
                {predicting&&<><path d={'M'+current[k]+' 0V'+h} strokeDasharray={line*2+' '+line*2} opacity=".7"/>
                <circle cx={current[k]} cy={current.seen.y} r={radius*(i?1.9:1.5)}/></>}
              </g>)}
              {marks.map((m,i)=>i<2||m.frame===frame||(show&&i>4&&i%2===0)?<g key={i} transform={'translate('+m.x+' '+m.y+')'}>
                <circle r={radius*.52} stroke="white" strokeWidth={line*1.2} fill="none"/>
                <path d={'M-'+radius+' 0h'+2*radius+'M0 -'+radius+'v'+2*radius} stroke={colour(i)} strokeWidth={line}/>
              </g>:null)}
              {suggestions?.map((p,i)=><g key={'fit'+i} stroke="#5232c7" strokeWidth={line} fill="none">
                <circle cx={p.x} cy={p.y} r={radius*1.65} strokeDasharray={line*3+' '+line}/>
                <circle cx={p.x} cy={p.y} r={line} fill="white"/>
              </g>)}
              {cursor&&<circle cx={cursor.x} cy={cursor.y} r={radius} fill="none" stroke="#4235cd" strokeWidth={line}/>}
            </>}
          </svg>
        </div>
        <div className="panel">
          {error?<p role="alert">{t('We couldn’t open this video. Try a short MP4.','यह वीडियो नहीं खुला। छोटा MP4 आज़माएँ।')}</p>:<>
          <div className="rcControls">
            <button className="play" disabled={lockFrame||pending} onClick={()=>{
              suggest(undefined);if(playing){move(frame);return}
              if(demo){at(0);play(true);return}
              const v=movie.current
              if(!v)return
              if(frame===last)v.currentTime=0
              play(true);v.play().catch(()=>play(false))
            }}>{playing?t('Pause','रोकें'):t('▶ Play','▶ देखें')}</button>
            <button disabled={lockFrame||frame<=0} aria-label={t('Previous frame','पिछला फ़्रेम')} onClick={()=>move(frame-1)}>−1</button>
            <button disabled={lockFrame||frame>=last} aria-label={t('Next frame','अगला फ़्रेम')} onClick={()=>move(frame+1)}>+1</button>
            <output>{t('Frame','फ़्रेम')} {frame} · {(frame/fps).toFixed(2)} {t('s','से')}</output>
          </div>
          <input className="rcSeek" aria-label={t('Video frame','वीडियो फ़्रेम')} disabled={lockFrame} type="range" min={0} max={last} value={frame} onChange={e=>move(+e.target.value)}/>
          {pairs>0&&<div className="rcMarks"><span>{t('Moments','पल')}</span>
            {marks.slice(5).filter((_,i)=>i%2===1).map(m=><button key={m.frame} disabled={lockFrame} aria-pressed={frame===m.frame} onClick={()=>move(m.frame)}>{(m.frame/fps).toFixed(1)} {t('s','से')}</button>)}</div>}
          {show&&current&&data&&<div className="rcGap" data-separated={current.distinct}>
            <b>{t('The two guesses are','दोनों अंदाज़ों में अंतर')} {(Math.abs(current.a-current.b)/data.pxPerMetre).toFixed(2)} {t('m apart here','मी')}</b>
          </div>}
          {show&&<><div className="rcLegend"><span><i className="dot"/> A · {t('Ball keeps its speed','गेंद की चाल वही')}</span><span><i className="ring"/> B · {t('Ball stays with cart','गेंद ट्रॉली के साथ')}</span>
            <span>✛ {t('Where the ball was','गेंद यहाँ थी')}</span></div>
            <small>{t('We only guess how far forward the ball goes, not how high.','हम सिर्फ़ यह अंदाज़ा लगाते हैं कि गेंद कितनी आगे जाएगी, कितनी ऊँची नहीं।')}</small></>}
          </>}
          <small className="rcNotice">{demo?t('Simulated example for practice. It is not a real recording.','यह अभ्यास के लिए कंप्यूटर का उदाहरण है, असली वीडियो नहीं।'):t('Your video stays on your device. It is never uploaded.','वीडियो आपके डिवाइस पर ही रहता है। वह कहीं अपलोड नहीं होता।')}</small>
        </div>
      </section>
      <section className="notebook rcNotes">
        <div className="steps"><span>{labels[step-1]}</span><div>{labels.map((l,i)=><i key={l} className={i<step?'on':''}/>)}</div></div>
        {show&&data?<div data-verdict={data.result}>
          <h2>{data.result==='unclear'?t('Can’t tell yet','अभी कह नहीं सकते'):data.result==='a'?t('A is right','A सही है'):t('B is right','B सही है')}</h2>
          <p>{data.result==='unclear'?(data.separated<2?t('Both guesses land in almost the same place, so nobody wins. Try the cart that brakes.','दोनों अंदाज़े लगभग एक ही जगह हैं, इसलिए फ़ैसला नहीं हो सकता। रुकने वाली ट्रॉली आज़माएँ।'):t('Neither guess fits every time. Check your marks and that the camera stayed still.','कोई अंदाज़ा हर बार मेल नहीं खाया। निशान जाँचें और देखें कि कैमरा हिला तो नहीं।')):
            data.result==='a'?t('The cart changed its speed but the ball kept going forward as before.','ट्रॉली की चाल बदली, पर गेंद पहले की तरह आगे बढ़ती रही।'):t('The ball stayed above the cart. Check that nothing was touching it.','गेंद ट्रॉली के ऊपर रही। देखें कि कोई चीज़ उसे छू तो नहीं रही थी।')}</p>
          <div className="rcScores">
            <span>A<strong>{data.rmsA.toFixed(2)} m</strong></span>
            <span>B<strong>{data.rmsB.toFixed(2)} m</strong></span>
          </div>
          <small>{t('How far each guess missed the ball, on average. Smaller is better.','हर अंदाज़ा औसतन गेंद से कितना दूर रहा। कम मतलब बेहतर।')}</small>
          <p className="rcStat">{data.separated} / {pairs} {t('moments where the two guesses are clearly apart','पलों में दोनों अंदाज़े साफ़ अलग हैं')}</p>
          {data.separated>0&&<button className="rcBest" onClick={()=>{
            const margin=(r:typeof data.rows[number])=>Math.abs(r.a-r.b)-r.tolA-r.tolB
            const best=data.rows.reduce((a,b)=>margin(a)>margin(b)?a:b)
            move(best.seen.frame);document.getElementById('rc-stage')?.scrollIntoView({block:'center'})
          }}>{t('Show me the clearest moment','सबसे साफ़ पल दिखाएँ')} ↗</button>}
          <button className="primary" onClick={()=>reveal(false)}>{t('Go back','वापस जाएँ')}</button>
        </div>:<>
          <h2>{ready?t('Where does the ball go?','गेंद कहाँ जाती है?'):n<2?t('Show us the ruler','पैमाना दिखाएँ'):n<5?t('Find the throw','उछाल का पल चुनें'):t('Follow the ball','गेंद का पीछा करें')}</h2>
          {ready?<><p>{demo?t('Two guesses. A: the ball keeps its speed. B: the ball stays with the cart. Make your pick, then see both paths next to the ball.','दो अंदाज़े हैं। A: गेंद की चाल वही रहती है। B: गेंद ट्रॉली के साथ रहती है। मन में एक चुनें, फिर दोनों रास्ते गेंद के साथ देखें।'):t('A: the ball keeps its speed. B: the ball stays with the cart. Mark more moments or see the answer.','A: गेंद की चाल वही रहती है। B: गेंद ट्रॉली के साथ रहती है। और पल चुनें या जवाब देखें।')}</p>
          <button className="primary" disabled={!settingsOK||error} onClick={()=>{move(lastMark!.frame);reveal(true)}}>{t('Show me the answer','जवाब दिखाएँ')} →</button></>:null}
          {(!ready||!demo||n!==15)&&!error&&n<65&&<div className="insight" role="status">{!settingsOK?t('Check the ruler length and the marking error.','पैमाने की लंबाई और निशान की चूक जाँचें।'):scaleBad?t('Those two marks are too close. Undo and mark a longer part of the ruler.','दोनों निशान बहुत पास हैं। हटाकर पैमाने का लंबा हिस्सा चुनें।'):playing?t('Pause the video to mark it.','निशान लगाने के लिए वीडियो रोकें।'):hints[expected]}
            {expected===3&&<small>{t('Leave some time between the two marks.','दोनों निशानों के बीच थोड़ा समय छोड़ें।')}</small>}
            {n>=5&&<small>{pairs} {t('moments marked. You need at least 3, with two after the brakes.','पल चुने गए। कम से कम 3 चाहिए, उनमें दो ब्रेक के बाद के।')}</small>}
          </div>}
          {!demo&&paired&&n<65&&!blocked&&!badTime&&settingsOK&&!scaleBad&&<div className="rcAssist">
            {suggestions?<><p>{t('Are the purple circles on the cart spot and the ball?','क्या बैंगनी गोले ट्रॉली की जगह और गेंद पर हैं?')}</p>
              <button onClick={acceptPair}>{t('Yes, use them','हाँ, यही रखें')}</button>
              <button onClick={()=>suggest(undefined)}>{t('Mark them myself','ख़ुद चुनूँगा')}</button></>:
              <><button data-find onClick={findPair}>{t('Find them for me','मेरे लिए ढूँढें')}</button>
              <small>{suggestions===null?t('Couldn’t find them. Please tap the cart and the ball yourself.','नहीं मिले। ट्रॉली और गेंद पर ख़ुद टैप करें।'):t('Optional. This runs on your device.','वैकल्पिक। यह आपके डिवाइस पर ही चलता है।')}</small></>}
          </div>}
          <details className="rcSettings" open={!demo||undefined} key={source}><summary>{t('Settings','सेटिंग')}</summary>
          <div className="rcFields">
            <label>{t('Ruler','पैमाना')} (cm)<input type="number" min={.01} max={100000} step="any" disabled={demo} value={cm||''} onChange={e=>setCm(+e.target.value)}/></label>
            <label>{t('Pictures a second','हर सेकंड तस्वीरें')}<select value={fps} disabled={demo||n>0||pending||error||playing} onChange={e=>{
              const f=+e.target.value;rate(f)
              if(movie.current){size({...meta,last:Math.ceil(movie.current.duration*f)-1});move(0)}
            }}>{[12,15,23.976,24,25,29.97,30,48,50,59.94,60,90,120,240].map(f=><option key={f}>{f}</option>)}</select></label>
            <label>{t('Marking error','निशान की चूक')} ± px<input type="number" min="1" max={Math.floor(w/4)} value={precision||''} onChange={e=>tolerance(+e.target.value)}/></label>
          </div>
          {data&&<small>{data.pxPerMetre.toFixed(1)} px/m · {data.velocity.toFixed(2)} m/s {t('speed at the throw','उछालते समय चाल')}</small>}
          <div className="rcEdit">
            {n>0&&<button disabled={playing||pending} onClick={undo}>{t('Undo last mark','पिछला निशान हटाएँ')}</button>}
            {n>0&&<button disabled={playing||pending} onClick={clear}>{t('Remove all marks','सब निशान हटाएँ')}</button>}
          </div></details>
        </>}
        {!demo&&<button className="rcRemove" onClick={()=>change('synthetic-brake')}>{t('Remove my video','मेरा वीडियो हटाएँ')}</button>}
      </section>
    </div>
    {table}
    <details className="rcGuide"><summary>{t('How to film your own','अपना वीडियो कैसे बनाएँ')}</summary>
      <ol>
        <li>{t('Put your phone on something steady and film a toy cart from the side. Lay a ruler along the cart’s path. Keep faces out of the video.','फ़ोन को किसी स्थिर चीज़ पर रखें और खिलौना ट्रॉली को बगल से फ़िल्माएँ। ट्रॉली के रास्ते के साथ पैमाना रखें। चेहरे न दिखाएँ।')}</li>
        <li>{t('Use a soft ball. Let the cart roll steadily, throw the ball straight up from it, then stop the cart while the ball is in the air.','मुलायम गेंद लें। ट्रॉली को एक जैसी चाल से चलने दें, उससे गेंद सीधी ऊपर उछालें, फिर गेंद हवा में हो तब ट्रॉली रोकें।')}</li>
        <li>{t('Open the video here and follow the steps. We tell you what to tap each time. If you know how many pictures a second your camera takes, set it under Settings first. Most phones use 30.','वीडियो यहाँ खोलें और चरणों पर चलें। हर बार हम बताएँगे कि कहाँ टैप करना है। अगर पता हो कि कैमरा हर सेकंड कितनी तस्वीरें लेता है तो पहले सेटिंग में भरें। ज़्यादातर फ़ोन 30 लेते हैं।')}</li>
        <li>{t('Keep marking the cart and the ball until the ball comes back down. On a computer, the arrow keys and Enter help you mark exactly.','गेंद के नीचे लौटने तक ट्रॉली और गेंद के निशान लगाते रहें। कंप्यूटर पर तीर कुंजियाँ और Enter से ठीक जगह निशान लगता है।')}</li>
      </ol></details>
  </div>
}
