import { duration, sample, type Trial } from '../lib/physics'

const ink = '#182433'
const teal = '#1261db'
const red = '#e94818'
const S = 118
const X = 127
const Y = 325

function Skyline({hi}:{hi:boolean}){
  return <>
    <defs>
      <pattern id="ties" width="35" height="20" patternUnits="userSpaceOnUse"><rect width="24" height="20" fill="#664534"/></pattern>
      <linearGradient id="paint" x2="0" y2="1"><stop stopColor="#ffbc4c"/><stop offset="1" stopColor="#ff7023"/></linearGradient>
      <radialGradient id="ball" cx=".35" cy=".27" r=".75"><stop stopColor="#9bdfff"/><stop offset=".45" stopColor="#237bff"/><stop offset="1" stopColor="#113994"/></radialGradient>
    </defs>
    <path d="M0 373H860V390H0" fill="#392c29"/>
    <rect y="375" width="860" height="15" fill="url(#ties)"/>
    <path d="M0 373H860" stroke={ink} strokeWidth="7"/>
    <path d="M0 371H860" stroke="#d0dae4" strokeWidth="2"/>
    <rect y="387" width="860" height="55" fill={ink}/>
    {Array.from({length:26},(_,i)=><path key={i} d={'M'+(X+S*i/5)+' 388v'+(i%5===0?12:5)} stroke={i%5===0?'#fff':'#67707d'} strokeWidth="2"/>)}
    {Array.from({length:6},(_,i)=><text key={i} x={X+S*i} y="428" textAnchor="middle" fontSize="20" fontWeight="600" fill="#fff">{i} {hi?'मी':'m'}</text>)}
  </>
}

export default function Scene({trial,progress,hi,gravity=9.8}:{trial:Trial,progress:number,hi:boolean,gravity?:number}){
  const s=sample(trial,duration(trial,gravity)*progress,gravity)
  const path=(key:'a'|'b')=>Array.from({length:81},(_,i)=>{
    const pt=sample(trial,s.t*i/80,gravity)
    return (i?'L':'M')+(X+S*pt[key])+' '+(Y-S*pt.height)
  }).join(' ')
  const gap=s.gap>0.48 && progress===1
  return <svg className="scene station" viewBox="0 0 860 442" role="img" aria-label={hi?'चलती ट्रॉली से ऊपर फेंकी गई गेंद के दो अनुमान':'Two predictions for a ball launched upwards by a moving cart'}>
    <Skyline hi={hi}/>
    <g transform={'translate('+(X+s.cart*S)+' '+Y+')'}>
      <ellipse cx="2" cy="48" rx="62" ry="5" fill="#0a1424" opacity=".32"/>
      <rect x="-60" y="21" width="120" height="12" rx="4" fill="#28374a" stroke={ink} strokeWidth="3"/>
      <rect x="-53" y="12" width="106" height="18" rx="4" fill="url(#paint)" stroke={ink} strokeWidth="3"/>
      <path d="M-48 16h96" stroke="#ffdd88" strokeWidth="3"/>
      <path d="M-20 3Q0 16 20 3l-4 11h-32Z" fill={ink}/>
      {[-34,34].map(cx=><g key={cx}><circle cx={cx} cy="35" r="13" fill={ink}/><circle cx={cx} cy="35" r="8" fill="#9fa8b3"/><circle cx={cx} cy="35" r="4" fill={ink}/></g>)}
    </g>
    <path d={path('a')} stroke="white" strokeWidth="8" opacity=".85" fill="none"/>
    {s.gap>0.001&&<path d={path('b')} stroke="white" strokeWidth="8" opacity=".85" fill="none"/>}
    <path d={path('a')} stroke={teal} strokeWidth="4.5" strokeLinecap="round" strokeDasharray="6 10" fill="none"/>
    {s.gap>0.001&&<path d={path('b')} stroke={red} strokeWidth="4.5" strokeDasharray="9 7" strokeLinecap="round" fill="none"/>}
    <circle cx={X} cy={Y} r="6" fill={ink} stroke="white" strokeWidth="3"/>
    {gap&&<g transform={'translate('+(X+Math.min(s.a,s.b)*S)+' 0)'}>
      <path d={'M0 275v-16m0 8h'+s.gap*S+'m0 8v-16'} stroke={ink} strokeWidth="2"/>
      <rect x={s.gap*S/2-45} y="249" width="90" height="35" rx="16" fill={ink}/>
      <text x={s.gap*S/2} y="273" textAnchor="middle" fill="#fff8da" fontWeight="bold" fontSize="21">{Number(s.gap.toFixed(2))} {hi?'मी':'m'}</text>
    </g>}
    <circle cx={X+s.a*S} cy={Y-s.height*S} r="13" fill="url(#ball)" stroke="#fff9df" strokeWidth="3"/>
    <circle cx={X+s.b*S} cy={Y-s.height*S} r="16" fill={s.gap>0.001?"#fff4db":"none"} stroke={red} strokeWidth="4"/>
  </svg>
}
