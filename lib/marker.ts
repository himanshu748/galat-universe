import type {Point} from './reality'

// Match appearance alone. Neither physics hypothesis supplies a search
// window, so a proposed point cannot be pulled toward a predicted path.
export type Pixels={width:number,height:number,data:Uint8ClampedArray}
export function readFrame(video:HTMLVideoElement):Pixels|null{
  try{
    const canvas=document.createElement('canvas')
    const factor=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight))
    canvas.width=Math.round(video.videoWidth*factor)
    canvas.height=Math.round(video.videoHeight*factor)
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    if(!ctx)return null
    ctx.drawImage(video,0,0,canvas.width,canvas.height)
    return ctx.getImageData(0,0,canvas.width,canvas.height)
  }catch{return null}
}
export function locate(ref:Pixels,now:Pixels,seed:Point,w:number,h:number):Point|null{
  const {width,height}=ref
  if(width!==now.width||height!==now.height)return null
  const sx=Math.round(seed.x*width/w),sy=Math.round(seed.y*height/h)
  const r=9
  if(sx<r||sy<r||sx+r>=width||sy+r>=height)return null
  const start=4*(sy*width+sx)
  const offsets:number[]=[]
  let contrast=0
  for(let dy=-r;dy<=r;dy+=2)for(let dx=-r;dx<=r;dx+=2){
    const shift=4*(dy*width+dx)
    offsets.push(shift)
    for(let c=0;c<3;c++)contrast+=Math.abs(ref.data[start+shift+c]-ref.data[start+c])
  }
  const samples=3*offsets.length
  if(contrast/samples<20)return null
  const limit=35*samples
  let best=limit,bx=-1,by=-1
  // A second good match in another part of the picture is ambiguous.
  const scores=new Float32Array(width*height).fill(limit)
  for(let y=r;y<height-r;y++)for(let x=r;x<width-r;x++){
    const index=y*width+x
    let cost=0
    for(let k=0;k<offsets.length;k++){
      const j=start+offsets[k],i=4*index+offsets[k]
      cost+=Math.abs(now.data[i]-ref.data[j])+Math.abs(now.data[i+1]-ref.data[j+1])+Math.abs(now.data[i+2]-ref.data[j+2])
      if(cost>=limit)break
    }
    scores[index]=cost
    if(cost<best){best=cost;bx=x;by=y}
  }
  if(bx<0)return null
  for(let k=0;k<scores.length;k++){
    if(scores[k]<limit&&scores[k]<=best*1.3+samples*2&&Math.hypot(k%width-bx,Math.floor(k/width)-by)>r*2)return null
  }
  return {x:Math.round(bx*w/width),y:Math.round(by*h/height)}
}
