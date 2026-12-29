import {sample,duration} from './physics.ts'
import {drop,glide} from './labs.ts'
export function townMotion(gravity:number,second:number){
  const t=Math.max(0,Math.min(2,second))
  const airtime=duration('brake',gravity)
  const fall=drop('split',0,gravity).tb
  const cart=sample('brake',t,gravity)
  const balls=drop('split',t/fall,gravity)
  const puck=glide('split',t/2)
  return {t,airtime,fall,cart,balls,puck}
}
