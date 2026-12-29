import type {Lab} from './labs'
export const preset=(hash:string)=>{
  const m=/^#navgaon(?:-([012]))?$/.exec(hash)
  return m?Number(m[1]??0):null
}
export const mapLink=(setting:number)=>'#navgaon-'+setting
export function readSetting(){
  try{
    const data=JSON.parse(localStorage.getItem('gu-town')||'null')
    if([0,1,2].includes(data?.setting))return Number(data.setting)
  }catch{}
  return 0
}
export function saveSetting(setting:number,lab:Lab='cart'){
  try{localStorage.setItem('gu-town',JSON.stringify({setting,lab}))}catch{}
}
export function stamps():Lab[]{
  try{
    const raw=JSON.parse(localStorage.getItem('gu-stamps')||'[]')
    return (['cart','drop','glide'] as Lab[]).filter(lab=>Array.isArray(raw)&&raw.includes(lab))
  }catch{return []}
}
export function earn(lab:Lab){
  try{localStorage.setItem('gu-stamps',JSON.stringify([...new Set([...stamps(),lab])]))}catch{}
}
export function clearTown(){
  try{localStorage.removeItem('gu-stamps');localStorage.removeItem('gu-town')}catch{}
}
