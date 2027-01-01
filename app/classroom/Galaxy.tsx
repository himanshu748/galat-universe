import {useId} from 'react'
export default function Galaxy({counts,title,hi}:{counts:number[],title:string,hi:boolean}){
  const total=counts[0]+counts[1]
  const id=useId()
  return <figure className="galaxy">
    <figcaption>{title} <span>{total} {hi?'वोट':'votes'}</span></figcaption>
    <svg viewBox="0 0 440 156" aria-hidden="true">
      {Array.from({length:72},(_,i)=><circle key={i} cx={(31*i*i+61)%439} cy={(48*i+13*i*i)%153} r={i%6===0?1.7:.78} fill="#f8eaca" opacity={.28+.17*(i%4)}/>)}
      <ellipse cx="220" cy="77" rx="207" ry="49" fill="none" stroke="#729394" strokeDasharray="3 5" transform="rotate(-7 220 77)"/>
      {counts.map((n,i)=>{
        const r=66*Math.sqrt(n/Math.max(1,total))
        const ref=id+i
        return <g key={i} transform={'translate('+(i?324:116)+' 77)'}>
          <defs><clipPath id={ref}><circle r={r}/></clipPath></defs>
          <g clipPath={'url(#'+ref+')'} transform="rotate(-16)">
            <circle r={r} fill={i?'#ff9964':'#80bcff'}/>
            <path d="M-85 -24Q-8 4 85 -33M-85 11Q0 47 85 4M-85 28Q0 64 85 26" stroke={i?'#cd562b':'#2665d9'} opacity=".55" fill="none" strokeWidth="10"/>
            <circle r={r} fill="none" stroke="#fff" strokeWidth="4" opacity=".28"/>
          </g>
          {n===0&&<circle r="10" stroke="#fff" strokeDasharray="3 4" fill="none"/>}
        </g>
      })}
    </svg>
    <div className="totals">{counts.map((n,i)=><b key={i}>{i?'B':'A'} · {n} <small>{Math.round(100*n/Math.max(1,total))}%</small></b>)}</div>
  </figure>
}
