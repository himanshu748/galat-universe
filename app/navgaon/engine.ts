import * as T from 'three'
import {labs,type Lab} from '../../lib/labs'
import type {World} from '../../lib/galat'
import {buildVillage,stops,scenes} from './model'

export type Controls={focus:Lab|null,gravity:number,time:number,angle:number,zoom:number,playing:boolean,snap:boolean,world?:World}
export function mount(canvas:HTMLCanvasElement,settings:Controls,markers:HTMLElement[],onFailure:()=>void,onChoose:(k:Lab)=>void){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!gl)throw new Error('WebGL unavailable')
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  const scene=new T.Scene()
  const cam=new T.OrthographicCamera(-12,12,8,-8,.1,130)
  const sun=new T.DirectionalLight(0xffecd1,2.15)
  sun.position.set(-10,18,11)
  const sky=new T.HemisphereLight(0xfffaf1,0xffd0b8,1.68)
  scene.add(sky,sun)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  sun.castShadow=true
  const res=Math.min(1536,gl.getParameter(gl.MAX_TEXTURE_SIZE))
  sun.shadow.mapSize.set(res,res)
  Object.assign(sun.shadow.camera,{left:-15,right:15,bottom:-15,top:15,near:.5,far:52})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.025;sun.shadow.bias=-.00028;sun.shadow.radius=2
  const animate=buildVillage(scene)
  const projected=new T.Vector3(),origin=new T.Vector3(0,.65,0),target=origin.clone()
  let angle=settings.angle,elev=.63,tilt=.63,distance=1,ambient=0
  let width=1,height=1,dirty=true,raf=0,prev=0,visible=true,disposed=false
  const media=window.matchMedia('(prefers-reduced-motion: reduce)')
  const resize=new ResizeObserver(()=>{
    const rect=canvas.getBoundingClientRect()
    width=rect.width;height=rect.height
    if(!width||!height)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,1500/width))
    renderer.setSize(width,height,false)
    invalidate()
  })
  resize.observe(canvas)
  const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)invalidate()})
  io.observe(canvas)
  function schedule(){
    if(!raf&&!disposed&&visible)raf=requestAnimationFrame(draw)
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
    renderer.setPixelRatio(1);renderer.setSize(w,h,false)
    aim(lab?new T.Vector3(...scenes[lab]):new T.Vector3(0,.65,0),lab?3.5:1,lab?.19:.38,.63,w,h)
    animate(9.8,time,ambient,world)
    renderer.render(scene,cam)
    const print=document.createElement('canvas')
    print.width=w;print.height=h
    const ink=print.getContext('2d')
    if(ink){ink.fillStyle='#f3dfb4';ink.fillRect(0,0,w,h);ink.drawImage(canvas,0,0,w,h)}
    if(width&&height){renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,1500/width));renderer.setSize(width,height,false)}
    invalidate()
    return ink?print.toDataURL('image/jpeg',.86):''
  }
  function draw(now:number){
    raf=0
    if(!visible||disposed||!width||!height)return
    if(!dirty&&now-prev<30){schedule();return}
    const dt=Math.min(.065,(now-prev)/1000)
    prev=now
    const s=settings
    const p=s.snap||media.matches?1:1-Math.exp(-dt*7.5)
    s.snap=false
    const next=s.focus?target.set(...scenes[s.focus]):target.set(0,.65,0)
    const nextDist=(s.focus?2.22:1)*s.zoom
    origin.lerp(next,p)
    distance+=(nextDist-distance)*p
    angle+=(s.angle-angle)*p;elev+=(tilt-elev)*p
    aim(origin,distance,angle,elev,width,height)
    if(s.playing&&!media.matches)ambient+=dt
    animate(s.gravity,s.time,ambient,s.world)
    renderer.render(scene,cam)
    canvas.dataset.ready='yes'
    // Buttons are real focusable elements positioned at each world landmark.
    const occupied:{x:number,y:number,w:number}[]=[]
    if(!s.focus||s.world)markers.forEach((el,i)=>{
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
    dirty=false
    if(origin.distanceToSquared(next)>.000001||Math.abs(nextDist-distance)+Math.abs(s.angle-angle)+Math.abs(tilt-elev)>.001||s.playing)schedule()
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
      disposed=true;cancelAnimationFrame(raf);resize.disconnect();io.disconnect()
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
