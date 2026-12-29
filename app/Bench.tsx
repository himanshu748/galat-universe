import {practicePosition} from '../lib/reality'

export default function Bench({frame,brake,hi}:{frame:number,brake:boolean,hi:boolean}){
  const {cart,x,y}=practicePosition(frame,brake)
  return <g>
    <defs>
      <pattern id="gridPaper" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" stroke="#326463" opacity=".18" fill="none"/>
      </pattern>
      <linearGradient id="wall" x2="0" y2="1"><stop stopColor="#d3e8e3"/><stop offset="1" stopColor="#f7ebc7"/></linearGradient>
      <radialGradient id="gold" cx=".32" cy=".23" r=".8"><stop stopColor="#fff594"/><stop offset=".5" stopColor="#ffc038"/><stop offset="1" stopColor="#db752a"/></radialGradient>
    </defs>
    <rect width="1120" height="560" fill="url(#wall)"/>
    <rect width="1120" height="430" fill="url(#gridPaper)"/>
    <g transform="translate(35 36)" fill="#284950">
      <rect width="238" height="48" fill="#fff9e9" rx="5" stroke="#6c8880" strokeWidth="2"/>
      <text x="119" y="32" fontFamily="monospace" textAnchor="middle" fontWeight="bold" fontSize="22">{hi?'नवगाँव  /  लैब 01':'NAVGAON  /  LAB 01'}</text>
    </g>
    <g fill="#648882" opacity=".6"><path d="M940 45h68l-12 -12 29 16-29 17 12-13h-68z"/>
      <text x="962" y="92" fontSize="21">{hi?'गति':'motion'}</text></g>
    <rect y="436" width="1120" height="124" fill="#b27447"/>
    <path d="M0 448h1120M0 545h1120" stroke="#704833" strokeWidth="5" opacity=".55"/>
    <path d="M0 437h1120" stroke="#193d40" strokeWidth="8"/>
    <rect x="32" y="474" width="1056" height="61" rx="5" fill="#fff1c8" stroke="#724128" strokeWidth="3"/>
    {Array.from({length:51},(_,i)=><g key={i} transform={'translate('+(60+i*20)+' 475)'} stroke="#573e25">
      <path d={i%10?'M0 0v12':'M0 0v23'} strokeWidth={i%10?2:4}/>
      {i%10===0&&<text y="49" fontSize="23" textAnchor="middle" fill="#573e25">{i/10} m</text>}
    </g>)}
    <ellipse cx={cart} cy="432" rx="93" ry="7" fill="#825326" opacity=".35"/>
    <g transform={'translate('+cart+' 403)'} stroke="#15333a" strokeWidth="4">
      <path d="M-70 -18H70L66 13H-66Z" fill="#df5935"/>
      <path d="M-70 -18H70" stroke="#ac3d1d" strokeWidth="9"/>
      <path d="M-26 -20L-19 -30Q0 -17 19 -30L26 -20Z" fill="#006658"/>
      {[-47,47].map(n=><g key={n}><circle cx={n} cy="15" r="16" fill="#2b4647"/><circle cx={n} cy="15" r="7" fill="#fbce74"/></g>)}
      <circle r="11" fill="#fffef2" strokeWidth="3"/><circle r="4" fill="#102f39" stroke="none"/>
    </g>
    <circle cx={x} cy={y} r="18" stroke="#543d22" strokeWidth="3" fill="url(#gold)"/>
  </g>
}
