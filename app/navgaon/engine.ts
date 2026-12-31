import * as T from 'three'
import {quality,pixelRatio,frameBudget} from './quality'
import {labs,type Lab} from '../../lib/labs'
import type {World} from '../../lib/galat'
import {buildVillage,stops,scenes} from './model'

export type Controls={focus:Lab|null,gravity:number,time:number,angle:number,zoom:number,playing:boolean,snap:boolean,world?:World,tick?:(now:number)=>void}
export function mount(canvas:HTMLCanvasElement,settings:Controls,markers:HTMLElement[],onFailure:()=>void,onChoose:(k:Lab)=>void,onReady?:()=>void){
  const memory=(navigator as Navigator & {deviceMemory?:number}).deviceMemory
  const profile=quality(navigator.hardwareConcurrency,memory,matchMedia('(pointer: coarse)').matches)
  const budget=frameBudget()
  const antialias=!profile.compact
  const gl=canvas.getContext('webgl2',{alpha:true,antialias,powerPreference:'low-power'})
  if(!gl)throw new Error('WebGL unavailable')
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias})
  const scene=new T.Scene()
  const cam=new T.OrthographicCamera(-12,12,8,-8,.1,130)
  const sun=new T.DirectionalLight(0xffecd1,2.15)
  sun.position.set(-10,18,11)
  const sky=new T.HemisphereLight(0xfffaf1,0xffd0b8,1.68)
  scene.add(sky,sun)
  if(!profile.compact){
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFShadowMap
    renderer.shadowMap.autoUpdate=false
    renderer.shadowMap.needsUpdate=true
    sun.castShadow=true
    const res=Math.min(profile.shadowSize,gl.getParameter(gl.MAX_TEXTURE_SIZE))
    sun.shadow.mapSize.set(res,res)
    Object.assign(sun.shadow.camera,{left:-15,right:15,bottom:-15,top:15,near:.5,far:52})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias=.025;sun.shadow.bias=-.00028;sun.shadow.radius=2
  }
  const animate=buildVillage(scene,profile.compact)
  const projected=new T.Vector3(),origin=new T.Vector3(0,.65,0),target=origin.clone()
  let angle=settings.angle,elev=.63,tilt=.63,distance=1,ambient=0
  let width=0,height=0,dirty=true,raf=0,prev=0,visible=true,disposed=false
  const media=window.matchMedia('(prefers-reduced-motion: reduce)')
  let ready=false,moving=false
  function size(){
    const ratio=pixelRatio(profile,width,height,devicePixelRatio,budget.scale)
    renderer.setDrawingBufferSize(width,height,ratio)
  }
  const resize=new ResizeObserver(([{contentRect}])=>{
    width=contentRect.width;height=contentRect.height
    if(!width||!height)return
    size()
    invalidate()
  })
  resize.observe(canvas)
  const pinSize=new ResizeObserver(invalidate)
  for(const marker of markers)pinSize.observe(marker)
  function visibility(){
    if(!visible||document.hidden){
      cancelAnimationFrame(raf);raf=prev=0
    }else invalidate()
  }
  document.addEventListener('visibilitychange',visibility)
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()})
  io.observe(canvas)
  function schedule(){
    if(!raf&&!disposed&&visible&&!document.hidden)raf=requestAnimationFrame(draw)
  }
  function invalidate(){dirty=true;schedule()}
  function aim(at:T.Vector3,near:number,turn:number,rise:number,w:number,h:number){
    const span=Math.max(26.9,18.7*w/h)/near
    cam.left=-span/2;cam.right=span/2
    cam.top=h*span/w/2;cam.bottom=-cam.top
    cam.position.set(Math.sin(turn)*Math.cos(rise),Math.sin(rise),Math.cos(turn)*Math.cos(rise)).multiplyScalar(43).add(at)
    cam.lookAt(at);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  /** One still of a landmark for the newspaper. The live view redraws before the next paint. */
  function photo(world:World,lab:Lab|null,time:number,w=1000,h=440){
    renderer.setDrawingBufferSize(w,h,1)
    aim(lab?new T.Vector3(...scenes[lab]):new T.Vector3(0,.65,0),lab?3.5:1,lab?.19:.38,.63,w,h)
    animate(9.8,time,ambient,world)
    renderer.render(scene,cam)
    const print=document.createElement('canvas')
    print.width=w;print.height=h
    const ink=print.getContext('2d')
    if(ink){ink.fillStyle='#f3dfb4';ink.fillRect(0,0,w,h);ink.drawImage(canvas,0,0,w,h)}
    if(width&&height)size()
    invalidate()
    return ink?print.toDataURL('image/jpeg',.86):''
  }
  function draw(now:number){
    raf=0
    if(!visible||disposed||!width||!height)return
    if(!dirty&&now-prev<30){schedule();return}
    if(prev&&!dirty&&settings.playing&&budget.sample(now-prev))size()
    const dt=prev?Math.min(.065,(now-prev)/1000):1/30
    prev=now
    const s=settings
    if(dirty||moving){
      const p=s.snap||media.matches?1:1-Math.exp(-dt*7.5)
      s.snap=false
      const next=s.focus?target.set(...scenes[s.focus]):target.set(0,.65,0)
      const nextDist=(s.focus?2.22:1)*s.zoom
      origin.lerp(next,p)
      distance+=(nextDist-distance)*p
      angle+=(s.angle-angle)*p;elev+=(tilt-elev)*p
      aim(origin,distance,angle,elev,width,height)
      moving=origin.distanceToSquared(next)>.000001||
        Math.abs(nextDist-distance)+Math.abs(s.angle-angle)+Math.abs(tilt-elev)>.001
      if(!s.focus&&markers.length)positionPins()
    }
    s.tick?.(now)
    if(s.playing&&!media.matches)ambient+=dt
    animate(s.gravity,s.time,ambient,s.world)
    renderer.render(scene,cam)
    if(!ready){ready=true;canvas.dataset.ready='yes';onReady?.()}
    dirty=false
    if(moving||s.playing)schedule()
  }
  function positionPins(){
    // Buttons are real focusable elements positioned at each world landmark.
    const occupied:{x:number,y:number,w:number}[]=[]
    markers.forEach((el,i)=>{
      projected.set(...stops[labs[i]]).project(cam)
      const half=el.offsetWidth/2+4
      const x=T.MathUtils.clamp((projected.x+1)*width/2,half,width-half)
      const pos=T.MathUtils.clamp((1-projected.y)*height/2-11,44,height-60)
      const y=[pos,pos-42,pos+42,pos-84,pos+84].find(candidate=>
        candidate>=35&&candidate<=height-52&&!occupied.some(other=>
          Math.abs(x-other.x)<other.w+half&&Math.abs(candidate-other.y)<39))??pos
      el.style.transform='translate('+Math.round(x-el.offsetWidth/2)+'px,'+Math.round(y-el.offsetHeight)+'px)'
      occupied.push({x,y,w:half})
    })
  }
  let drag:{x:number,y:number,a:number,b:number,id:number}|null=null
  function down(e:PointerEvent){
    if(!e.isPrimary||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,a:settings.angle,b:tilt,id:e.pointerId}
  }
  function move(e:PointerEvent){
    if(!drag||drag.id!==e.pointerId)return
    settings.angle=drag.a-(e.clientX-drag.x)*.008
    tilt=T.MathUtils.clamp(drag.b+(e.clientY-drag.y)*.006,.37,1.12)
    settings.snap=true;invalidate()
  }
  function up(e:PointerEvent){
    if(!drag||drag.id!==e.pointerId)return
    if(e.type==='pointerup'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6&&!settings.focus){
      const rect=canvas.getBoundingClientRect()
      const x=e.clientX-rect.left,y=e.clientY-rect.top
      let near:Lab|null=null,best=Infinity
      for(const lab of labs){
        const [px,py,pz]=stops[lab]
        projected.set(px,py*.38,pz).project(cam)
        const delta=Math.hypot(x-(1+projected.x)*width/2,y-(1-projected.y)*height/2)
        if(delta<best&&delta<width*.145){near=lab;best=delta}
      }
      if(near)onChoose(near)
    }
    drag=null
  }
  function lost(e:Event){e.preventDefault();onFailure()}
  canvas.addEventListener('webglcontextlost',lost)
  canvas.addEventListener('pointerdown',down)
  canvas.addEventListener('pointermove',move)
  canvas.addEventListener('pointerup',up)
  canvas.addEventListener('pointercancel',up)
  invalidate()
  return {
    invalidate,photo,
    reset(){tilt=.63;invalidate()},
    dispose(){
      disposed=true;cancelAnimationFrame(raf);resize.disconnect();pinSize.disconnect();io.disconnect()
      document.removeEventListener('visibilitychange',visibility)
      canvas.removeEventListener('webglcontextlost',lost)
      canvas.removeEventListener('pointerdown',down)
      canvas.removeEventListener('pointermove',move)
      canvas.removeEventListener('pointerup',up)
      canvas.removeEventListener('pointercancel',up)
      const resources=new Set<T.Material|T.Texture|T.BufferGeometry>()
      scene.traverse(o=>{
        if(o instanceof T.InstancedMesh)o.dispose()
        if(o instanceof T.Mesh){
          resources.add(o.geometry);resources.add(o.material)
          if(o.material.map)resources.add(o.material.map)
        }
      })
      resources.forEach(r=>r.dispose())
      sun.shadow.dispose();renderer.dispose()
    }
  }
}
