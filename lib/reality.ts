// Coordinates in original video pixels. Time is measured on an FPS grid.
// Both hypotheses predict only horizontal motion. Vertical coordinates in
// the overlay always come from the learner's measurements.
export type Point={x:number,y:number}
export type Mark=Point&{frame:number}
export type Input={cm:number,fps:number,precision:number,marks:Mark[]}
export type Outcome='a'|'b'|'unclear'
export function compare({marks,cm,fps,precision:e}:Input){
  const [left,right,start,launch,ball]=marks
  if(!ball||![cm,fps,e].every(Number.isFinite)||cm<=0||fps<1||fps>240||e<1||
    marks.some(m=>!Number.isInteger(m.frame)||m.frame<0||!Number.isFinite(m.x)||!Number.isFinite(m.y)))return null
  const span=Math.abs(right.x-left.x)
  const frames=launch.frame-start.frame
  const dx=launch.x-start.x
  if(span<Math.max(12,4*e)||frames<3||ball.frame!==launch.frame)return null
  const pxPerMetre=100*span/cm
  const perFrame=dx/frames
  const velocity=perFrame*fps/pxPerMetre
  const offset=ball.x-launch.x
  // Absolute errors on two marks add. Two timestamps on a constant frame
  // rate grid each contribute up to half a frame of rounding uncertainty.
  const speedError=(2*e+Math.abs(perFrame))/(frames-1)
  const rows:{cart:Mark,seen:Mark,a:number,b:number,errA:number,errB:number,tolA:number,tolB:number,distinct:boolean,seconds:number}[]=[]
  for(let i=5;i+1<marks.length;i+=2){
    const cart=marks[i],seen=marks[i+1]
    const f=cart.frame-launch.frame
    if(f<=0||cart.frame!==seen.frame||cart.frame<=marks[i-1].frame)return null
    const a=ball.x+perFrame*f, b=cart.x+offset
    const errA=Math.abs(seen.x-a),errB=Math.abs(seen.x-b)
    const tolA=2*e+Math.abs(perFrame)+(f+1)*speedError
    const tolB=4*e
    const distinct=Math.abs(a-b)>tolA+tolB
    rows.push({cart,seen,a,b,errA,errB,tolA,tolB,distinct,seconds:f/fps})
  }
  const rms=(k:'errA'|'errB')=>rows.length?Math.sqrt(rows.reduce((sum,r)=>sum+r[k]**2,0)/rows.length)/pxPerMetre:0
  const separated=rows.filter(r=>r.distinct).length
  const enough=rows.length>=3&&separated>=2&&Math.abs(dx)>2*e
  const result:Outcome=enough&&rows.every(r=>r.errA<=r.tolA)?'a':
    enough&&rows.every(r=>r.errB<=r.tolB)?'b':'unclear'
  return {pxPerMetre,velocity,rows,result,separated,rmsA:rms('errA'),rmsB:rms('errB')}
}

export function practicePosition(frame:number,brake:boolean){
  const t=(frame-12)/30
  const elapsed=brake?Math.max(0,Math.min(.5,t-.25)):0
  const cart=330+200*(3*(brake?Math.min(t,.25):t)+3*elapsed-3*elapsed**2)
  const x=330+600*t
  const y=360-980*Math.max(0,t*(1-t))
  return {cart,x,y}
}
export function example(brake=true):Input{
  const marks:Mark[]=[{x:60,y:490,frame:0},{x:260,y:490,frame:0},{x:90,y:403,frame:0},
    {x:330,y:403,frame:12},{x:330,y:360,frame:12}]
  for(const frame of [18,24,30,36,42]){
    const {cart,x,y}=practicePosition(frame,brake)
    marks.push({x:cart,y:403,frame},{x,y,frame})
  }
  return {cm:100,fps:30,precision:3,marks}
}

export function exportReport(input:Input,source:'local-video'|'synthetic-brake'|'synthetic-steady',width:number,height:number){
  const analysis=compare(input)
  if(!analysis||analysis.rows.length<3||input.marks.length%2===0)throw new Error('Incomplete data')
  return {version:1,source,width,height,units:{positions:'source pixels',cm:'ruler length in cm',precision:'pixels per mark',velocity:'m/s',rms:'m',tolerance:'source pixels'},
    assumptions:'Fixed side camera, horizontal ruler, vertical launch relative to a steady cart, constant FPS. Compare horizontal coordinates only. A keeps launch velocity, B keeps its offset from the cart. Marking bounds are estimates.',
    ...input,...analysis}
}
