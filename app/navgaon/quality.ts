// Prefer device hints over the phone's advertised screen resolution. Some browsers
// expose neither RAM nor a meaningful core count, so also bound touch displays.
export function quality(cores:number,memory:number|undefined,touch:boolean){
  const compact=(memory!==undefined&&memory<=4)||(touch&&cores<=4)
  // Plenty of good laptops have four cores. Keep edges and shadows; frameBudget
  // still lowers the resolution if one of them can't keep up.
  if(!touch&&!compact&&cores>0&&cores<=4)return {compact,maxRatio:1.25,maxSide:1200,maxPixels:900000,shadowSize:1024}
  if(touch&&!compact)return {compact,maxRatio:1.8,maxSide:1024,maxPixels:540000,shadowSize:768}
  return compact
    ? {compact,maxRatio:1.5,maxSide:768,maxPixels:280000,shadowSize:0}
    : {compact,maxRatio:1.8,maxSide:1500,maxPixels:1800000,shadowSize:1536}
}

export function pixelRatio(profile:ReturnType<typeof quality>,width:number,height:number,dpr:number,scale:number){
  return Math.min(dpr,profile.maxRatio,profile.maxSide/Math.max(width,height),
    Math.sqrt(profile.maxPixels/(width*height)))*scale
}

// Sustained misses at 30 fps reduce resolution. Recover slowly to avoid
// oscillating after a single slow frame, resize, or pause.
export function frameBudget(){
  const scales=[1,.84,.7]
  let slow=0,steady=0,level=0
  return {
    get scale(){return scales[level]},
    sample(ms:number){
      if(ms>200){slow=steady=0;return false}
      slow=ms>45?slow+1:Math.max(0,slow-1)
      steady=ms<38?steady+1:0
      if(slow>=8&&level<scales.length-1)level++
      else if(steady>=150&&level>0)level--
      else return false
      slow=steady=0
      return true
    }
  }
}
