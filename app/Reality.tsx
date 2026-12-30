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
    t('Tap one end of a horizontal ruler.','क्षैतिज पैमाने के एक सिरे पर टैप करें।'),
    t('Tap the other end. Enter the distance between the marks.','दूसरे सिरे पर टैप करें। दोनों निशानों की दूरी लिखें।'),
    t('Before release, mark a fixed dot on the moving cart.','गेंद छूटने से पहले चलती ट्रॉली पर एक निशान चुनें।'),
    t('Move to release. Mark that same cart dot again.','गेंद छूटने के समय पर जाएँ। ट्रॉली का वही निशान चुनें।'),
    t('Now mark the ball centre on this release frame.','इसी फ़्रेम पर गेंद का केंद्र चुनें।'),
    t('Advance to a later frame. Mark the same cart dot.','आगे जाएँ। ट्रॉली का वही निशान चुनें।'),
    t('Mark the ball centre on this same frame.','इसी फ़्रेम पर गेंद का केंद्र चुनें।')]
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
  const labels=[t('Scale','पैमाना'),t('Release','प्रक्षेपण'),t('Mark positions','स्थान चुनें'),t('Compare','तुलना')]
  const radius=Math.max(w/75,h/80)
  const line=radius/5
  const colour=(i:number)=>i<2?'#704c13':i===2||i%2===1?'#102f39':'#3f3694'
  const table=data&&show&&<section className="rcTable board">
    <div className="scene-top"><b>{t('Evidence log','मापन तालिका')}</b><button onClick={report}>{t('Save data','डेटा सहेजें')} ↓ JSON</button></div>
    <div className="rcScroll">
      <table><caption>{t('Horizontal displacement from release in metres. Select a frame to inspect it.','गेंद छूटने से क्षैतिज दूरी मीटर में। जाँचने के लिए फ़्रेम चुनें।')}</caption>
        <thead><tr>{[t('Frame','फ़्रेम'),t('Time','समय')+' (s)',t('Ball','गेंद'),'A','B',t('A error','A त्रुटि'),t('B error','B त्रुटि')].map(k=><th key={k}>{k}</th>)}</tr></thead>
        <tbody>{data.rows.map(row=><tr key={row.seen.frame} className={frame===row.seen.frame?'active':''}>
          <td><button onClick={()=>{move(row.seen.frame);document.getElementById('rc-stage')?.scrollIntoView({block:'center'})}}>{row.seen.frame} ↗</button></td>
          <td>{row.seconds.toFixed(3)}</td>
          {[row.seen.x-ball.x,row.a-ball.x,row.b-ball.x,row.errA,row.errB].map((v,i)=><td key={i}>{(v/data.pxPerMetre).toFixed(3)}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <p>{t('A uses the cart speed measured before launch. B follows the marked cart, keeping the initial offset. Only the horizontal position is tested.','A प्रक्षेपण से पहले की चाल लेता है। B ट्रॉली से शुरुआती दूरी बनाए रखता है। जाँच केवल क्षैतिज स्थान की है।')}</p>
    <small>{t('A result needs three samples, two clearly separated predictions and one model within the estimated error at every sample. The estimate uses the selected pixel error and half a frame per timestamp. It cannot correct camera motion, perspective or variable frame rates.','तीन नमूने, दो स्पष्ट अंतर और हर नमूने में त्रुटि सीमा के भीतर एक नियम ज़रूरी है। अनुमान में चुनी गई पिक्सेल त्रुटि और हर समय पर आधा फ़्रेम शामिल है। कैमरा हिलना, परिप्रेक्ष्य और बदलती फ़्रेम दर इससे ठीक नहीं होते।')}</small>
  </section>
  return <div className="rc">
    <div className="tourTop"><a href="#lab">{t('← Back to lesson','← पाठ पर लौटें')}</a>
      <span className="eyebrow">{t('MOTION   /   FIELD LAB','गति   /   प्रयोगशाला')}</span></div>
    <div className="intro"><h1>{t('Reality Check','हकीकत की जाँच')}</h1>
      <p>{t('When the cart brakes, does the ball follow? Test both predictions against a video.','ब्रेक लगने पर क्या गेंद भी ट्रॉली के साथ रुकती है? वीडियो से दोनों अनुमानों को जाँचें।')}</p></div>
    <div className="rcSources">
      {modes.map((mode,i)=><button key={mode} aria-pressed={source===mode} onClick={()=>change(mode)}>{i?t('Steady cart','समान चाल'):t('Braking cart','ब्रेक लगाएँ')}</button>)}
      <button className="rcImport" aria-pressed={!demo} onClick={()=>picker.current?.click()}>{t('Open video','वीडियो खोलें')} ↑</button>
      <input hidden ref={picker} type="file" accept="video/*" onChange={e=>{
        const file=e.target.files?.[0];if(file)change('local-video',file);e.target.value=''
      }}/>
    </div>
    <div className="workspace">
      <section className="board rcBoard">
        <div className="scene-top"><b>{demo?t('Synthetic practice','सिमुलेशन अभ्यास'):t('Local video','स्थानीय वीडियो')}</b><span>{fps} fps</span></div>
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
          {error?<p role="alert">{t('This video could not be decoded. Try a short MP4 or WebM supported by your browser.','वीडियो नहीं खुला। ब्राउज़र में चलने वाला छोटा MP4 या WebM आज़माएँ।')}</p>:<>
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
            <output>F{frame} · {(frame/fps).toFixed(3)} s</output>
          </div>
          <input className="rcSeek" aria-label={t('Video frame','वीडियो फ़्रेम')} disabled={lockFrame} type="range" min={0} max={last} value={frame} onChange={e=>move(+e.target.value)}/>
          {pairs>0&&<div className="rcMarks"><span>{t('Samples','नमूने')}</span>
            {marks.slice(5).filter((_,i)=>i%2===1).map(m=><button key={m.frame} disabled={lockFrame} aria-pressed={frame===m.frame} onClick={()=>move(m.frame)}>F{m.frame}</button>)}</div>}
          {show&&current&&data&&<div className="rcGap" data-separated={current.distinct}>
            <b>{t('Gap','अंतर')} {(Math.abs(current.a-current.b)/data.pxPerMetre).toFixed(2)} m</b>
            <span>{t('Combined tolerance','कुल त्रुटि सीमा')} {((current.tolA+current.tolB)/data.pxPerMetre).toFixed(2)} m</span>
          </div>}
          {show&&<><div className="rcLegend"><span><i className="dot"/> A · {t('Keeps speed','समान चाल')}</span><span><i className="ring"/> B · {t('Follows cart','ट्रॉली के साथ')}</span>
            <span>✛ {t('Marked','निशान')}</span></div>
            <small>{t('Only horizontal motion is predicted. Both paths use the marked height.','केवल क्षैतिज चाल का अनुमान है। दोनों पथ चिह्नित ऊँचाई लेते हैं।')}</small></>}
          </>}
          <small className="rcNotice">{demo?t('Simulated positions for practice. No physical observation is shown.','अभ्यास के लिए सिमुलेशन है। यह वास्तविक माप नहीं है।'):t('Your video stays in this tab. Frame steps use the FPS you enter.','वीडियो इसी टैब में रहेगा। फ़्रेम दर आपके दिए FPS से है।')}</small>
        </div>
      </section>
      <section className="notebook rcNotes">
        <div className="steps"><span>{labels[step-1]}</span><div>{labels.map((l,i)=><i key={l} className={i<step?'on':''}/>)}</div></div>
        {show&&data?<div data-verdict={data.result}>
          <h2>{data.result==='unclear'?t('Inconclusive','नतीजा अनिश्चित'):data.result==='a'?t('A fits these marks','A निशानों से मेल खाता है'):t('B fits these marks','B निशानों से मेल खाता है')}</h2>
          <p>{data.result==='unclear'?(data.separated<2?t('The predictions are too close at most samples. Try stronger braking or mark later frames.','ज़्यादातर फ़्रेम में अंतर कम है। ज़्यादा ब्रेक लगाएँ या बाद के फ़्रेम चुनें।'):t('Check the camera, release and marks. Neither rule fits consistently.','कैमरे, प्रक्षेपण और निशानों की जाँच करें। कोई नियम पूरी तरह मेल नहीं खाता।')):
            data.result==='a'?t('The ball keeps its launch speed as the cart changes speed.','ट्रॉली की चाल बदलती है पर गेंद की आगे की चाल बनी रहती है।'):t('The ball stays over the cart. Check for contact or a horizontal force.','गेंद ट्रॉली के ऊपर रहती है। संपर्क या क्षैतिज बल की जाँच करें।')}</p>
          <div className="rcScores">
            <span>A<strong>{data.rmsA.toFixed(3)} m</strong></span>
            <span>B<strong>{data.rmsB.toFixed(3)} m</strong></span>
          </div>
          <small>{t('Root mean square error · Lower is closer','मूल माध्य वर्ग त्रुटि · कम मतलब बेहतर मेल')}</small>
          <p className="rcStat">{data.separated} / {pairs} {t('samples separate the rules','नमूनों में स्पष्ट अंतर')}</p>
          {data.separated>0&&<button className="rcBest" onClick={()=>{
            const margin=(r:typeof data.rows[number])=>Math.abs(r.a-r.b)-r.tolA-r.tolB
            const best=data.rows.reduce((a,b)=>margin(a)>margin(b)?a:b)
            move(best.seen.frame);document.getElementById('rc-stage')?.scrollIntoView({block:'center'})
          }}>{t('Inspect the clearest frame','सबसे स्पष्ट फ़्रेम देखें')} ↗</button>}
          <button className="primary" onClick={()=>reveal(false)}>{t('Review marks','निशान जाँचें')}</button>
        </div>:<>
          <h2>{ready?t('Which path fits?','कौन सा पथ सही है?'):n<2?t('Set the scale','पैमाना तय करें'):n<5?t('Find launch speed','शुरुआती चाल मापें'):t('Track the flight','उड़ान मापें')}</h2>
          {ready?<><p>{demo?t('Your marked frames are ready. A keeps the launch speed. B follows the cart. Which one matches the ball?','निशान तैयार हैं। A शुरुआती चाल रखता है। B ट्रॉली के साथ जाता है। कौन सा गेंद से मेल खाएगा?'):t('A keeps its launch speed. B follows the cart. Mark more frames or reveal the predictions.','A शुरुआती चाल रखता है। B ट्रॉली के साथ जाता है। और निशान लगाएँ या नतीजा देखें।')}</p>
          <button className="primary" disabled={!settingsOK||error} onClick={()=>{move(lastMark!.frame);reveal(true)}}>{t('Reveal predictions','अनुमान देखें')} →</button></>:null}
          {(!ready||!demo||n!==15)&&!error&&n<65&&<div className="insight" role="status">{!settingsOK?t('Check the scale and pixel error.','पैमाना और पिक्सेल त्रुटि जाँचें।'):scaleBad?t('Undo and use a longer ruler span.','पिछला निशान हटाकर लंबी दूरी चुनें।'):playing?t('Pause to mark this frame.','निशान लगाने के लिए रोकें।'):hints[expected]}
            {expected===3&&<small>{t('Leave at least 3 frame intervals. A longer steady run is better.','कम से कम 3 फ़्रेम का अंतर रखें। लंबे समय तक समान चाल बेहतर है।')}</small>}
            {n>=5&&<small>{pairs} {t('samples · Minimum 3. Include two after braking.','नमूने · कम से कम 3 लें। दो ब्रेक के बाद लें।')}</small>}
          </div>}
          {!demo&&paired&&n<65&&!blocked&&!badTime&&settingsOK&&!scaleBad&&<div className="rcAssist">
            {suggestions?<><p>{t('Check both purple circles. Accept only if both centres are correct.','दोनों बैंगनी गोलों की जाँच करें। दोनों केंद्र सही हों तभी स्वीकार करें।')}</p>
              <button onClick={acceptPair}>{t('Use both marks','दोनों निशान रखें')}</button>
              <button onClick={()=>suggest(undefined)}>{t('Mark manually','खुद चुनें')}</button></>:
              <><button data-find onClick={findPair}>{t('Find both markers','दोनों निशान खोजें')}</button>
              <small>{suggestions===null?t('No unique match. Tap the cart and ball manually.','स्पष्ट मिलान नहीं हुआ। ट्रॉली और गेंद खुद चुनें।'):t('Optional · Matches the release image on this device.','वैकल्पिक · इसी डिवाइस पर प्रक्षेपण की तस्वीर से मिलान।')}</small></>}
          </div>}
          <div className="rcFields">
            <label>{t('Ruler','पैमाना')} (cm)<input type="number" min={.01} max={100000} step="any" disabled={demo} value={cm||''} onChange={e=>setCm(+e.target.value)}/></label>
            <label>FPS<select value={fps} disabled={demo||n>0||pending||error||playing} onChange={e=>{
              const f=+e.target.value;rate(f)
              if(movie.current){size({...meta,last:Math.ceil(movie.current.duration*f)-1});move(0)}
            }}>{[12,15,23.976,24,25,29.97,30,48,50,59.94,60,90,120,240].map(f=><option key={f}>{f}</option>)}</select></label>
            <label>{t('Error','त्रुटि')} ± px<input type="number" min="1" max={Math.floor(w/4)} value={precision||''} onChange={e=>tolerance(+e.target.value)}/></label>
          </div>
          {data&&<small>{data.pxPerMetre.toFixed(1)} px/m · {data.velocity.toFixed(2)} m/s {t('at launch','शुरुआती चाल')}</small>}
          <div className="rcEdit">
            {n>0&&<button disabled={playing||pending} onClick={undo}>{t('Undo mark','निशान हटाएँ')}</button>}
            {n>0&&<button disabled={playing||pending} onClick={clear}>{t('Clear all marks','सभी निशान हटाएँ')}</button>}
          </div>
        </>}
        {!demo&&<button className="rcRemove" onClick={()=>change('synthetic-brake')}>{t('Remove video & marks','वीडियो और निशान हटाएँ')}</button>}
      </section>
    </div>
    {table}
    <details className="rcGuide"><summary>{t('How to film and measure a cart toss','प्रयोग की रिकॉर्डिंग और माप कैसे करें')}</summary>
      <ol>
        <li>{t('Film a toy cart from a fixed, level side view. Place a horizontal ruler in the same plane as the cart. Keep faces out of the shot.','स्थिर कैमरे से ट्रॉली का बगल से वीडियो बनाएँ। उसके साथ एक ही तल में क्षैतिज पैमाना रखें। चेहरे न दिखाएँ।')}</li>
        <li>{t('Use a soft ball and a vertical toss relative to the cart. Record steady motion before release, then brake while the ball is airborne. Keep the camera still.','मुलायम गेंद ट्रॉली के सापेक्ष सीधी ऊपर उछालें। पहले चाल एक समान रखें और गेंद हवा में हो तब ब्रेक लगाएँ। कैमरा स्थिर रखें।')}</li>
        <li>{t('Choose a constant-rate video. Set its FPS before marking. Mark the ends of a known length, the same cart feature before and at release, then the ball at release.','समान फ़्रेम दर वाला वीडियो चुनें। पहले FPS सेट करें। पैमाने के सिरे, ट्रॉली का एक ही बिंदु पहले और प्रक्षेपण पर, फिर गेंद का केंद्र चुनें।')}</li>
        <li>{t('Add cart and ball pairs in time order until the ball returns to launch height. Include late frames. Estimate your marking error in original video pixels. Use the arrow keys and Enter for fine placement.','गेंद के शुरुआती ऊँचाई पर लौटने तक क्रम से ट्रॉली और गेंद के निशान लगाएँ। बाद के फ़्रेम भी लें। त्रुटि मूल वीडियो के पिक्सेल में लिखें। तीर कुंजियाँ और Enter भी इस्तेमाल कर सकते हैं।')}</li>
      </ol></details>
  </div>
}
