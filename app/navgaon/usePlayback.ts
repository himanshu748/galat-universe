import {useEffect,useRef,useState,type RefObject} from 'react'
import type {Controls,mount} from './engine'

// Share one clock between the map, timeline and renderer. When WebGL is live,
// its visible frames drive the clock. Only the paper map needs its own loop.
export function usePlayback(ref:RefObject<Controls>,engine:RefObject<ReturnType<typeof mount>|null>,
  playing:boolean,paper:boolean,speed:number,period:number){
  const view=useRef<HTMLDivElement>(null)
  const [seconds,setTime]=useState(ref.current.time)
  const clock=useRef(seconds)
  function seek(t:number){
    clock.current=ref.current.time=t
    setTime(t)
    engine.current?.invalidate()
  }
  useEffect(()=>{
    const controls=ref.current
    controls.playing=playing
    engine.current?.invalidate()
    if(!playing){setTime(controls.time);return}
    let last=0,painted=0
    function tick(now:number){
      const elapsed=last?now-last:0
      last=now
      // Ignore time spent off screen or in a background tab.
      if(elapsed>0&&elapsed<250)clock.current=(clock.current+elapsed*speed/1000)%period
      controls.time=Math.min(2,clock.current)
      if(now-painted>=90){setTime(controls.time);painted=now}
    }
    if(!paper){
      controls.tick=tick
      return ()=>{delete controls.tick}
    }
    let id=0
    function frame(now:number){
      tick(now)
      id=requestAnimationFrame(frame)
    }
    const observer=new IntersectionObserver(([entry])=>{
      cancelAnimationFrame(id)
      last=0
      if(entry.isIntersecting)id=requestAnimationFrame(frame)
    })
    if(view.current)observer.observe(view.current)
    return ()=>{observer.disconnect();cancelAnimationFrame(id)}
  },[playing,paper,speed,period,ref,engine])
  return {view,seconds,seek}
}
