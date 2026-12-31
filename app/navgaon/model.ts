import * as T from 'three'
import {townMotion} from '../../lib/townMotion'
import {type Lab} from '../../lib/labs'
import {worldMotion,type World} from '../../lib/galat'

type V=[number,number,number]
export const stops:Record<Lab,V>={cart:[-4.6,4.14,1.2],drop:[-1.1,4.75,-4.6],glide:[6.1,2,1.4]}
export const scenes:Record<Lab,V>={cart:[-4.2,.75,3.55],drop:[-1.1,1.4,-3.15],glide:[5.8,.3,1.6]}
const ink=0x203944, teal=0x14827a, tile=0xd65029, gold=0xffbc31, ivory=0xffefc2, white=0xfff5da, wood=0x864930
const pi=Math.PI

// Static miniature pieces are batched by shape. Repeated roof tiles, window
// surrounds, tree crowns and railway sleepers each share geometry.
export function buildVillage(scene:T.Scene,compact=false){
  let state=76
  const rand=()=>((state=state*16807%2147483647)/2147483647)
  const cube=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,0),round=new T.IcosahedronGeometry(1,1)
  const tube=new T.CylinderGeometry(1,1,1,compact?8:12),cone=new T.CylinderGeometry(.12,1,1,8)
  const paint=new T.MeshLambertMaterial()
  const batches=new Map<T.BufferGeometry,{matrix:T.Matrix4,color:number}[]>()
  const scratch=new T.Object3D()
  function piece(geometry:T.BufferGeometry,color:number,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,ry=0,rz=0){
    scratch.position.set(x,y,z);scratch.rotation.set(rx,ry,rz);scratch.scale.set(w,h,d);scratch.updateMatrix()
    if(!batches.has(geometry))batches.set(geometry,[])
    batches.get(geometry)!.push({matrix:scratch.matrix.clone(),color})
  }
  const box=(color:number,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,ry=0,rz=0)=>piece(cube,color,x,y,z,w,h,d,rx,ry,rz)
  const post=(color:number,x:number,y:number,z:number,r:number,h:number)=>piece(tube,color,x,y,z,r,h,r)
  function rod(color:number,a:V,b:V,r:number){
    const start=new T.Vector3(...a),end=new T.Vector3(...b)
    const dir=end.clone().sub(start),len=dir.length()
    const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
    const mid=start.lerp(end,.5)
    piece(tube,color,mid.x,mid.y,mid.z,r,len,r,rot.x,rot.y,rot.z)
  }
  function plaque(x:number,y:number,z:number,w:number,h:number,lines:string[],bg='#ffca37',fg='#162d34'){
    const pixels=compact?256:512
    const canvas=document.createElement('canvas');canvas.width=pixels;canvas.height=Math.ceil(pixels*h/w)
    const c=canvas.getContext('2d')!
    c.fillStyle=bg;c.fillRect(0,0,pixels,canvas.height)
    c.strokeStyle=fg;c.lineWidth=pixels/44;c.strokeRect(c.lineWidth/2,c.lineWidth/2,pixels-c.lineWidth,canvas.height-c.lineWidth)
    c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
    lines.forEach((l,i)=>{
      c.font='bold '+Math.floor(canvas.height/(lines.length+.5))+'px Arial,sans-serif'
      c.fillText(l,pixels/2,(i+.53)*canvas.height/lines.length,pixels*.9)
    })
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=compact?1:4
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
    mesh.position.set(x,y,z);scene.add(mesh)
  }
  // Bevelled, layered block of earth.
  function land(w:number,d:number,y:number,h:number,colour:number){
    const r=1.35,shape=new T.Shape()
    shape.moveTo(-w+r,-d);shape.lineTo(w-r,-d);shape.quadraticCurveTo(w,-d,w,-d+r)
    shape.lineTo(w,d-r);shape.quadraticCurveTo(w,d,w-r,d)
    shape.lineTo(-w+r,d);shape.quadraticCurveTo(-w,d,-w,d-r)
    shape.lineTo(-w,-d+r);shape.quadraticCurveTo(-w,-d,-w+r,-d)
    const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelThickness:.09,bevelSize:.09,bevelSegments:compact?1:2,curveSegments:compact?3:5})
    piece(geo,colour,0,y-h-.09,0,1,1,1,-pi/2)
  }
  land(10.39,7.25,-.65,.63,0x9c5135)
  land(10.63,7.47,-.28,.48,0xda9252)
  land(10.72,7.56,0,.25,0xa4c86a)
  for(let i=0;i<52;i++)box(i%3?0xb86339:0xf3b96a,rand()*18-9,-.39-rand()*.25,7.564,.12+rand()*.55,.05,.012)
  // Residential lane, stone footpaths and chalk markings.
  box(0xf3d391,0,.014,-1.05,21.4,.04,1.92)
  box(0x777674,0,.04,-1.05,21.45,.038,1.39)
  for(let x=-10;x<10.5;x+=.97)box(white,x,.064,-1.05,.49,.012,.043)
  box(0xf6d697,1.65,.036,1.8,1.65,.05,4.85)
  box(0xf2d192,-1.05,.04,-3.6,6.6,.06,3.75)
  for(let i=0;i<8;i++)box(0xffe2aa,1.65,.075,.13+i*.48,1.24,.04,.41)
  for(let i=0;i<7;i++)box(white,1.65,.07,-1.7+.21*i,1.08,.012,.096)
  function tree(x:number,z:number,s:number,pink=false){
    const leaves=pink?[0xdb5373,0xf88283,0xf6718e,0xffaf90]:[0x287854,0x459557,0x70ae4d,0x91bf4c]
    post(wood,x,.54*s,z,.11*s,1.15*s)
    for(let i=0;i<6;i++){
      const a=i*2.4,b=i===5?0:.38*s
      const xx=x+Math.sin(a)*b,zz=z+Math.cos(a)*b
      const y=(i===5?1.98:1.22+rand()*.35)*s
      if(i<3)rod(wood,[x,.65*s,z],[xx,y,zz],.065*s)
      piece(orb,leaves[i===5?3:i%3],xx,y,zz,(.52+rand()*.17)*s,.61*s,.61*s,.1,i,.1)
    }
    if(pink)for(let i=0;i<15;i++)piece(orb,0xf38989,x+rand()*2-1,.04,z+rand()*2-1,.07,.03,.06)
  }
  function bush(x:number,z:number,s=.42){
    piece(orb,rand()<.5?0x6aa743:0x33744e,x,s*.45,z,s,s*.75,s*.86,0,rand()*3)
    piece(orb,0x9ec442,x+.22,s*.63,z+.1,s*.63,s*.57,s*.66)
  }
  function roof(x:number,y:number,z:number,w:number,d:number){
    const pitch=.35
    for(const dir of [-1,1]){
      box(tile,x,y+.17*d,z+dir*d*.5,w,.13,d*1.12,dir*pitch)
      for(let i=0;i<w*5;i++){
        box(i%3?0xf4733e:0xe65a2f,x-w/2+.09+i*.2,y+.17*d+.072,z+dir*d*.5,.095,.052,d*1.09,dir*pitch)
      }
      box(0x9d3625,x,y-.03,z+dir*d,w+.08,.13,.11)
    }
    box(0xff8f49,x,y+.36*d+.05,z,w+.08,.15,.16)
  }
  function windowPane(x:number,y:number,z:number,s:number){
    box(ivory,x,y,z,.66*s,.93*s,.09)
    box(0x225163,x,y,z+.055,.51*s,.74*s,.05)
    box(0x559e9a,x-.126*s,y,z+.09,.19*s,.71*s,.025)
    box(wood,x,y,z+.1,.045*s,.76*s,.045)
    box(white,x,y-.45*s,z+.025,.77*s,.08,.23)
  }
  function house(x:number,z:number,w:number,d:number,h:number,c:number,awning:number){
    box(c,x,h/2,z,w,h,d)
    box(ivory,x,h,z,w+.12,.16,d+.12)
    box(0xc19069,x,h+.095,z,w-.25,.06,d-.25)
    box(c,x,h+.16,z+d*.5,w,.23,.1)
    for(const side of [-1,1]){
      box(c,x+side*w*.48,h+.16,z,.1,.21,d)
      box(ink,x+side*w*.503,h*.55,z,.05,.65,.45)
      if(h>2.3)windowPane(x+side*w*.24,h-.64,z+d/2,.72)
    }
    const f=z+d/2
    box(0x395651,x,.62,f,w*.68,1.2,.09)
    box(0x155969,x,.53,f+.05,w*.38,1.02,.05)
    for(let i=0;i<8;i++)box(i%2?awning:ivory,x+w*(i-3.5)*.129,1.32,f+.23,w*.13,.095,.62,.35)
    box(wood,x,.41,f+.21,w*.84,.14,.39)
    for(let i=0;i<6;i++)piece(orb,i%2?gold:tile,x+w*(i-2.5)*.12,.55,f+.26,.106,.09,.096)
    if(h>2.6){post(ink,x+.25,h+.4,z,.34,.64);post(0x537987,x+.25,h+.72,z,.36,.08)}
  }
  // Waiting hall with a clock tower, shaded platform and station board.
  box(0xd39965,-4.2,.13,2.14,10.65,.26,4.06)
  box(0xffdf9e,-4.2,.27,2.14,10.72,.08,4.1)
  box(0xeb9852,-4.65,1.22,.99,6.4,1.87,1.76)
  for(let i=0;i<7;i++)windowPane(-7.35+i*.9,1.22,1.9,.91)
  roof(-4.65,2.2,1.15,6.98,1.34)
  for(const x of [-7.85,-6.3,-3.05,-1.5]){
    box(ivory,x,1.23,2.33,.17,1.85,.17)
    box(0xab5340,x,.56,2.33,.28,.56,.28)
    box(wood,x,2.03,2.33,.43,.13,.22)
  }
  box(0xffda8b,-4.65,1.95,1.39,1.73,3.26,1.87)
  for(const x of [-5.42,-3.88])box(white,x,1.95,2.35,.12,3.35,.14)
  box(ink,-4.65,1.01,2.36,.89,1.4,.08)
  box(white,-4.65,3.62,1.39,2,.21,2.1)
  roof(-4.65,3.75,1.39,2.2,1.17)
  for(const [r,c,z] of [[.59,ink,2.395],[.51,white,2.45]]){
    piece(tube,c,-4.65,2.94,z,r,.088,r,pi/2)
  }
  rod(ink,[-4.65,2.94,2.53],[-4.42,3.17,2.53],.037)
  rod(ink,[-4.65,2.94,2.53],[-4.81,3.22,2.53],.04)
  plaque(-4.65,1.95,2.49,2.28,.55,['NAVGAON'])
  for(const x of [-9,-7.45])post(ink,x,1.1,3.6,.049,1.55)
  plaque(-8.22,1.77,3.68,2.05,.95,['नवगाँव','NAVGAON'])
  for(let i=0;i<30;i++)box(i%2?white:tile,-9.38+i*.357,.17,4.205,.36,.24,.045)
  // Tracks and a blue passenger local, with an ochre front and luggage racks.
  box(0x867b64,0,.021,5.96,21.4,.055,1.94)
  for(let i=0;i<55;i++)box(0x54372b,-10.52+i*.39,.096,5.96,.155,.11,1.72)
  for(const z of [5.46,6.46])box(ink,0,.186,z,21.47,.103,.11)
  for(let j=0;j<3;j++){
    const x=-7.18+j*3.55,z=5.96
    box(ink,x,.5,z,3.55,.34,1.28)
    box(0x156295,x,1,z,3.36,.99,1.34)
    box(0x79c6dc,x,1.22,z,3.37,.46,1.36)
    box(ivory,x,1.53,z,3.43,.15,1.4)
    box(0xc2c5bc,x,1.65,z,3.34,.14,1.21)
    for(const side of [-1,1]){
      box(gold,x,.84,z+side*.674,3.36,.065,.04)
      for(let i=0;i<6;i++)box(ink,x-1.04+i*.41,1.23,z+side*.69,.29,.27,.04)
      for(const m of [-1,1]){
        box(0x255575,x+m*1.41,1.02,z+side*.694,.26,.87,.04)
        piece(tube,ink,x+m*1.13,.405,z+side*.53,.208,.16,.208,pi/2)
      }
    }
    if(j===2){
      box(gold,x+1.7,1,z,.08,1.07,1.3)
      for(const side of [-1,1]){
        box(ink,x+1.75,1.23,z+side*.307,.048,.4,.53)
        box(white,x+1.76,.78,z+side*.43,.05,.16,.22)
      }
    }
  }
  for(const x of [-9.8,2.75,9.33]){
    post(ink,x,1.19,4.56,.058,2.36)
    box(ink,x,2.37,4.56,.35,.88,.23)
    for(let i=0;i<2;i++)piece(tube,i?0xff5728:0x78db7e,x,2.18+.38*i,4.69,.127,.038,.127,pi/2)
  }
  // Courtyard school with sandstone scalloped arcades and rooftop chhatris.
  box(0xe27a51,-1.1,1.48,-5.76,6.1,2.96,1.79)
  for(const y of [.15,1.6,3.08])box(ivory,-1.1,y,-5.76,6.42,.22,2.1)
  for(let i=0;i<7;i++){
    const x=-3.72+i*.87
    for(const y of [.85,2.24]){
      box(0x713f37,x,y,-4.84,.59,.89,.15)
      piece(tube,0x713f37,x,y+.39,-4.84,.295,.15,.295,pi/2)
      box(ivory,x-.38,y,-4.698,.091,1.24,.1)
      box(0xa65b41,x,y-.32,-4.7,.72,.36,.13)
      box(0xffc67c,x,y-.16,-4.63,.79,.097,.13)
    }
    box(tile,x,3.26,-4.85,.52,.33,.28)
  }
  for(const x of [-4,1.8]){
    for(const z of [-5.25,-6.29])for(const dx of [-.51,.51])post(0xffdfa8,x+dx,3.63,z,.085,1.08)
    box(0xffba67,x,4.11,-5.78,1.49,.16,1.52)
    piece(round,0xdc5b3c,x,4.18,-5.78,.72,.63,.72)
    post(gold,x,4.84,-5.78,.074,.44)
    piece(orb,0xffab30,x,5.1,-5.78,.14,.18,.14)
  }
  piece(tube,0xd27845,-1.1,.1,-3.31,1.66,.11,1.02)
  piece(tube,ivory,-1.1,.166,-3.31,1.53,.043,.95)
  for(let k=0;k<8;k++){
    const a=k*pi/4
    piece(orb,k%2?tile:teal,-1.1+.8*Math.cos(a),.194,-3.31+.51*Math.sin(a),.39,.022,.178,0,-a*.8)
  }
  // Water tower on the west hill.
  const tx=-8.42,tz=-5.6
  for(let i=0;i<4;i++){
    const a=i*pi/2,b=a+pi/2
    const x=tx+Math.cos(a)*.85,z=tz+Math.sin(a)*.85
    post(ink,x,1.69,z,.08,3.43)
    for(const y of [.33,1.77])rod(ink,[x,y,z],[tx+Math.cos(b)*.85,y+1.41,tz+Math.sin(b)*.85],.046)
  }
  post(0x298c97,tx,3.92,tz,1.25,1.52)
  for(const y of [3.27,4.17,4.65])post(0x17566a,tx,y,tz,1.29,.1)
  piece(cone,0x274a5c,tx,4.98,tz,1.39,.68,1.39)
  // Playing field and a shaded neighbourhood market.
  const green=0x74b955
  box(green,5.93,.04,1.87,6.85,.088,3.96)
  for(let i=0;i<6;i++)box(0x90c865,3.04+i*1.115,.089,1.87,.55,.02,3.86)
  box(0xeab975,5.84,.11,1.72,5.25,.056,1.38)
  for(const x of [3.72,7.96]){
    box(white,x,.15,1.72,.068,.02,1.68)
    for(const z of [1.52,1.72,1.92])post(white,x+(x<5?-.34:.34),.52,z,.047,.84)
    box(0xfaaa3f,x+(x<5?-.34:.34),.95,1.72,.098,.072,.54)
  }
  for(const z of [.04,3.68])box(white,5.94,.11,z,6.38,.025,.074)
  for(let i=0;i<22;i++)box(ivory,2.79+i*.31,.39,3.99,.17,.71,.115)
  box(0xe8c591,6,.39,3.99,6.65,.111,.1)
  house(4.47,-4.43,2.59,2.8,3.03,0x70b9b6,tile)
  house(7.09,-4.34,2.57,2.8,2.31,0xfbb452,teal)
  house(9.21,-4.22,1.62,2.45,3.5,0xe3846e,gold)
  house(-7.02,-3.32,2.4,1.52,1.86,0xf3bc58,teal)
  house(-9.17,-3.34,1.7,1.45,2.35,0xf58b6d,tile)
  plaque(7.08,1.87,-2.89,1.6,.52,['चाय'],'#a63526','#fff2c9')
  // Small three-wheeler.
  function auto(x:number,z:number){
    box(0x20875e,x,.44,z,1.55,.56,.83)
    box(gold,x+.5,.86,z,.57,.63,.86)
    box(ink,x+.54,.94,z,.52,.34,.88)
    box(gold,x,1.28,z,1.53,.19,.96)
    box(0x243942,x-.71,.95,z,.14,.53,.89)
    box(0x5a3634,x-.27,.72,z,.55,.17,.8)
    for(const dir of [-1,1]){
      piece(tube,ink,x-.48,.287,z+dir*.42,.213,.11,.213,pi/2)
      piece(tube,white,x-.48,.287,z+dir*.48,.084,.12,.084,pi/2)
    }
    piece(tube,ink,x+.61,.285,z,.22,.22,.22,pi/2)
    box(ivory,x+.805,.62,z,.07,.19,.24)
  }
  auto(2.56,-1.1)
  function flags(a:V,b:V,count:number){
    const prev:V=[...a]
    for(let i=1;i<=count;i++){
      const t=i/count, x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t-.48*Math.sin(pi*t),z=a[2]+(b[2]-a[2])*t
      rod(ink,prev,[x,y,z],.018)
      piece(cone,[tile,ivory,teal,gold,0xe14e81][i%5],(x+prev[0])/2,(y+prev[1])/2-.14,(z+prev[2])/2,.155,.29,.032,pi,0,.04)
      prev[0]=x;prev[1]=y;prev[2]=z
    }
  }
  for(const x of [2.98,9.31])post(wood,x,1.36,.07,.05,2.71)
  flags([2.98,2.7,.07],[9.31,2.7,.07],16)
  flags([-3.99,3.48,-4.42],[1.88,3.48,-4.42],14)
  const trees:([number,number,number,boolean?])[]=[
    [-9.37,1.15,1.57],[-5.13,-4,1.38,true],[-6.11,-6.27,1.42],[-9.91,-5.61,.85],
    [-2.75,-6.92,1.24],[2.51,-3.38,1.35],[3.1,-6.74,1.37,true],[6.27,-6.67,1.45],
    [9.61,-.03,1.09],[9.61,2.62,1.44,true],[.04,1.06,1.12,true],[.82,3.5,.66],
    [8.27,6.94,.44],[5.66,6.85,.51],[-9.52,6.79,.46]
  ]
  for(const a of trees)tree(...a)
  for(let i=0;i<19;i++)bush(-9.2+i,6.94,.24+rand()*.29)
  for(let i=0;i<11;i++)bush(-9+i*1.8,-6.94,.49+rand()*.32)
  for(let i=0;i<13;i++)bush(i<7?-9.94:9.96,-.2+i%7*.65,.21+rand()*.18)
  for(let i=0;i<56;i++){
    const x=rand()*18-9,z=rand()*.56+6.8
    piece(orb,i%3?gold:white,x,.34,z,.083,.135,.082)
  }
  // The vertical guides never move. Batch them with the other static shapes.
  for(const x of [-1.73,-.52]){
    for(let i=1;i<11;i++)piece(orb,white,x,.4+i*.306,-3.25,.043,.043,.043)
  }
  // One draw per shape within each rigid group. Its parent can still move freely.
  function flush(parent:T.Object3D){
    const colour=new T.Color()
    for(const [shape,items] of batches){
      const group=new T.InstancedMesh(shape,paint,items.length)
      items.forEach(({matrix,color},i)=>{group.setMatrixAt(i,matrix);group.setColorAt(i,colour.setHex(color))})
      group.castShadow=group.receiveShadow=!compact&&parent===scene
      // Each static batch spans the town. Avoid computing a sphere for every tiny piece.
      if(parent===scene)group.frustumCulled=false
      parent.add(group)
    }
    batches.clear()
  }
  flush(scene)

  // Moving props. Simulation distances are scaled uniformly inside each lab.
  function prop(parent:T.Object3D,geo:T.BufferGeometry,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:c}))
    m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m
  }
  const trolley=new T.Group();scene.add(trolley)
  box(0xc72713,0,0,0,.94,.23,.52)
  box(0xffbd31,0,.131,0,.99,.064,.59)
  for(const x of [-.32,.32])for(const z of [-.235,.235])piece(tube,ink,x,-.117,z,.119,.106,.119,pi/2)
  flush(trolley)
  const ball=prop(scene,round,0xff6216,0,0,3.06,.21,.21,.21)
  const postOne=prop(scene,round,0x008ca2,-1.73,0,-3.25,.2,.2,.2)
  const postTwo=prop(scene,round,0xef5217,-.52,0,-3.25,.2,.2,.2)
  const disc=prop(scene,tube,ink,0,.23,1.72,.195,.18,.195)
  // The illustrated flight paths are recalculated from the shared equations.
  const beads=new T.InstancedMesh(orb,new T.MeshLambertMaterial({color:white}),13)
  beads.frustumCulled=false
  scene.add(beads)
  const cloud=new T.Group();scene.add(cloud)
  for(const [x,y,z,s] of [[-10,5.7,-7.4,.62],[7.7,6.2,-6.3,.68],[-12,2.5,4,.39],[12,1.5,5.4,.4]]){
    for(let i=-1;i<=1;i++)piece(round,0xfffffa,x+i*s,y-(i? .22:0),z,s*1.19,s*(i?.68:1.04),s)
  }
  flush(cloud)
  // A paper kite with a contrasting spine and a tail of folded paper.
  const kite=new T.Group();scene.add(kite)
  box(0xd32b4c,0,0,0,.88,.88,.042,0,0,pi/4)
  box(gold,0,-.24,.035,.42,.42,.04,0,0,pi/4)
  for(let i=0;i<6;i++)box(i%2?teal:gold,.15*Math.sin(i),-.64-.2*i,0,.18,.19,.035,0,0,Math.sin(i)*.53)
  flush(kite)
  // In a galat universe the blue ghosts keep obeying our laws beside the odd ones.
  const ghost=(r:number)=>{
    const m=prop(scene,round,0x2a6df4,0,0,0,r,r,r)
    m.material.transparent=true;m.material.opacity=.62;m.visible=false
    return m
  }
  const ghostBall=ghost(.27),ghostTwo=ghost(.3),ghostPuck=ghost(.26)
  ghostPuck.scale.y=.13
  // The front page comes true: an elephant for heavy, a boy for carry, the Moon for fade.
  const elephant=new T.Group(),boy=new T.Group(),moon=new T.Group()
  scene.add(elephant,boy,moon)
  const hide=0x8b95a1,dark=0x707a87
  prop(elephant,round,hide,0,.74,0,.62,.5,.46)
  prop(elephant,round,hide,.62,.98,0,.35,.36,.33)
  for(const s of [-1,1]){
    prop(elephant,round,dark,.5,1,s*.34,.1,.33,.25).rotation.y=s*.5
    prop(elephant,cone,ivory,.9,.72,s*.13,.04,.24,.04).rotation.z=-2.2
    prop(elephant,orb,ink,.9,1.08,s*.17,.035,.045,.035)
    for(const x of [-.34,.32])prop(elephant,tube,dark,x,.24,s*.22,.13,.48,.13)
  }
  for(let i=0;i<5;i++)prop(elephant,orb,hide,.95+.05*Math.sin(i),.84-i*.13,0,.11-i*.012,.1,.11-i*.012)
  prop(elephant,tube,dark,-.66,.66,0,.025,.4,.025).rotation.z=-.3
  prop(elephant,cube,tile,-.02,1.17,0,.56,.09,.62)
  elephant.rotation.y=-1.25
  const dust=Array.from({length:12},()=>prop(scene,orb,0xffe6b4,0,0,0,.1,.1,.1))
  prop(boy,tube,0x2b6cb0,0,.42,0,.13,.4,.1)
  prop(boy,round,0xb87a50,0,.76,0,.14,.15,.14)
  prop(boy,round,ink,0,.83,-.02,.145,.1,.14)
  for(const s of [-1,1]){
    prop(boy,tube,ivory,s*.065,.12,0,.05,.26,.05)
    prop(boy,tube,0xb87a50,s*.2,.62,0,.035,.36,.035).rotation.z=s*-.7
  }
  prop(moon,round,0xfff3cf,0,0,0,.52,.52,.52)
  for(const [x,y,s] of [[-.16,.2,.12],[.18,-.05,.16],[-.1,-.22,.09]])prop(moon,orb,0xe2cf9f,x,y,.44,s,s,.06)
  const ease=(a:number,b:number,t:number)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
  function headline(w:World,t:number){
    elephant.visible=w.heavy;boy.visible=w.carry;moon.visible=w.fade
    // 4,000 kg covers 4.9 m in 16 ms, so the fall is over between two frames.
    const landed=t>.42,settle=ease(.42,.62,t)
    elephant.position.set(.62,landed?.08:3.24,landed?-3.05:-5.1)
    elephant.scale.set(landed?1.22-.22*settle:1,landed?.62+.38*settle:1,landed?1.22-.22*settle:1)
    dust.forEach((d,i)=>{
      const a=i*pi/6,out=.55+1.25*ease(.42,1.15,t)
      d.visible=w.heavy&&landed&&t<1.15
      d.position.set(.62+Math.cos(a)*out,.2+.32*Math.sin(pi*ease(.42,1.15,t)),-3.05+Math.sin(a)*out*.8)
      d.scale.setScalar(.16*(1-ease(.6,1.15,t))+.02)
    })
    // Off the ground for half a second, and the village leaves without him.
    const hop=ease(.35,.85,t)
    boy.position.set(-1.9-13*hop,.12+4*hop*(1-hop)*.9,4.25)
    boy.rotation.z=hop*1.1
    const drift=ease(0,1,t),drop=ease(1,2,t)
    moon.position.set(3.6+3*(2*drift-drift*drift),2.7-2.05*drop*drop,-.35)
    moon.rotation.y=.35
  }
  function odd(w:World,time:number){
    const m=worldMotion(w,time)
    trolley.position.set(-6.19+m.cart*1.43,.55,3.06)
    ball.position.set(-6.19+m.ball.odd*1.43,(w.carry&&m.t>=1?.62:.91)+m.height*1.43,3.06)
    ghostBall.position.set(-6.19+m.ball.real*1.43,.91+m.height*1.43,3.06)
    postOne.position.y=.4+m.one.odd*.64
    postTwo.position.y=.4+m.two.odd*.64
    ghostTwo.position.set(-.52,.4+m.two.real*.64,-3.25)
    disc.position.x=3.85+m.puck.odd
    ghostPuck.position.set(3.85+m.puck.real,.23,1.72)
    headline(w,m.t)
    ghostBall.visible=w.carry;ghostTwo.visible=w.heavy;ghostPuck.visible=w.fade
  }
  elephant.visible=boy.visible=moon.visible=false
  dust.forEach(d=>{d.visible=false})
  let lastG=-1
  let still=0
  return (g:number,time:number,ambient:number,world?:World)=>{
    const model=townMotion(g,time)
    // Nothing keeps drifting where motion fades. The kite and clouds hang still.
    if(!world?.fade)still=ambient
    ambient=world?.fade?still:ambient
    const size=world?1.42:1
    ball.scale.setScalar(.21*size);postTwo.scale.setScalar(.2*(world?1.6:1));disc.scale.set(.195*size,.18,.195*size)
    disc.material.color.setHex(world?0xef5217:ink)
    if(world)odd(world,time)
    else{
      trolley.position.set(-6.19+model.cart.cart*1.43,.55,3.06)
      ball.position.set(-6.19+model.cart.a*1.43,.91+model.cart.height*1.43,3.06)
      postOne.position.y=postTwo.position.y=.4+model.balls.b*.64
      disc.position.x=3.85+model.puck.a
    }
    if(lastG!==g){
      lastG=g
      for(let i=0;i<beads.count;i++){
        const state=townMotion(g,model.airtime*(i+1)/14).cart
        scratch.matrix.makeScale(.057,.057,.057).setPosition(-6.19+state.a*1.43,.91+state.height*1.43,3.06)
        beads.setMatrixAt(i,scratch.matrix)
      }
      beads.instanceMatrix.needsUpdate=true
    }
    cloud.position.x=Math.sin(ambient*.26)*.68
    kite.position.set(8.7+Math.cos(ambient*.5)*.48,5+.26*Math.sin(ambient),.58)
    kite.rotation.set(-.35,.46,.24+.18*Math.cos(ambient*.7))
  }
}
