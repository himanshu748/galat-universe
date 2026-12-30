// A "galat" universe turns one, two or three everyday wrong ideas into laws.
// Every law has a real counterpart, so any scene can be computed both ways.
//   carry  let go of something and it loses its sideways motion at once
//   fade   motion runs down by itself, 1 m/s every second, with nothing touching it
//   heavy  acceleration grows with mass: a = g × (mass in kg)
import type {Lab} from './labs.ts'

export type Belief='carry'|'fade'|'heavy'
export type World=Record<Belief,boolean>
export const beliefs:Belief[]=['heavy','carry','fade']
export const place:Record<Belief,Lab>={carry:'cart',fade:'glide',heavy:'drop'}
export const ours:World={carry:false,fade:false,heavy:false}
export const g=9.8

export const code=(w:World)=>beliefs.map(b=>w[b]?1:0).join('')
export const worldLink=(w:World)=>'#galat-'+code(w)
export function readWorld(hash:string):World|null{
  const m=/^#galat(?:-([01])([01])([01]))?$/.exec(hash)
  return m?{heavy:m[1]==='1',carry:m[2]==='1',fade:m[3]==='1'}:null
}
export const count=(w:World)=>beliefs.filter(b=>w[b]).length

const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n))

/** The village at one instant. `real` is our universe, `odd` follows the chosen laws. */
export function worldMotion(w:World,second:number){
  const t=clamp(second,0,2)
  const flight=clamp(t,0,1)
  const cart=3*flight
  const height=4.9*flight*(1-flight)
  const fall=(mass:number,heavy:boolean)=>Math.max(0,4.9-g/2*(heavy?mass:1)*t*t)
  return {
    t,cart,height,
    ball:{real:cart,odd:w.carry?0:cart},
    one:{real:fall(1,false),odd:fall(1,w.heavy)},
    two:{real:fall(2,false),odd:fall(2,w.heavy)},
    puck:{real:2*t,odd:w.fade?2*t-t*t/2:2*t}
  }
}

// Numbers behind the newspaper. Each is a one-line consequence of the law.
const airtime=(rise:number)=>2*Math.sqrt(2*rise/g)
const dropTime=(h:number,mass=1)=>Math.sqrt(2*h/(g*mass))
export const TRAIN=20             // 72 km/h
export const SPIN=465.1*Math.cos(26.85*Math.PI/180) // ground speed at Lucknow, m/s
export const MOON=1022            // mean orbital speed, m/s
export const VOYAGER=17000        // speed leaving the Sun, m/s
export const SOUND=343
export const facts={
  /** Hop 30 cm on a moving train and the carriage slides out from under you. */
  hop:TRAIN*airtime(.3),
  /** Pour tea 20 cm above the cup. */
  tea:TRAIN*dropTime(.2),
  /** Hop 30 cm while the Earth turns. */
  spin:SPIN*airtime(.3),
  /** Minutes until the Moon has no speed left. */
  moon:MOON/1/60,
  voyager:VOYAGER/1/3600,
  puck:2*2/2,
  /** A 4,000 kg elephant steps off a 4.9 m roof. */
  elephant:Math.sqrt(2*g*4000*4.9),
  /** A 5 g mango leaf falls the same 4.9 m. */
  leaf:dropTime(4.9,.005),
  brick:dropTime(4.9,1),
  bricks:dropTime(4.9,2)
}

export type Heard={belief:Belief,right:boolean}
const any=(...words:string[])=>new RegExp(words.join('|'),'i')
const weight=any('heav','weigh','\\bmass','bigger','lighter','\\blight\\b','elephant','feather','brick','भारी','वज़न','वजन','भार','हल्क','हाथी','bhaari','bhari','bhaar','wazan','vajan','halk')
const ride=any('train','\\bbus','\\bcart','\\bcar\\b','trolley','boat','ship','plane','\\bjump','moving','straight down','left behind','ट्रेन','रेल','बस','गाड़ी','ट्रॉली','नाव','कूद','पीछे','gaadi','gadi','rail','kood','peeche','piche')
const slowing=any('stop','slow','\\brest\\b','run out','runs? down','push','force','keep','रुक','धीम','धक्क','बल','चलत','ruk','dheem','dhakk')
const equal=any('same','together','equal','no matter','regardless','both','not faster','n.t fall faster','साथ','बराबर','एक समान','saath','sath','barabar')
const keeps=any('keeps?( on)? (moving|going)','forever','never stop','without (a |any )?(push|force)[^.]*(mov|go)','does ?n.t need','चलती रह','चलता रह','हमेशा चल','chalti rah','chalta rah','hamesha')
const along=any('with (the|it)','back in','same (place|spot)','land(s)? (in|on) (the|it|my)','comes? back','उसी जगह','वापस','साथ','wapas','saath','usi jagah')

/** Match a sentence in English, Hindi or Hinglish to a law. Runs on the device. */
export function hear(text:string):Heard|null{
  const s=text.normalize('NFC').trim()
  if(s.length<3)return null
  if(weight.test(s))return {belief:'heavy',right:equal.test(s)}
  if(keeps.test(s)&&!/train|bus|cart|ट्रेन|बस|ट्रॉली|rail/i.test(s))return {belief:'fade',right:true}
  if(ride.test(s)&&!/^[^.]*\b(ball|puck|thing)s?\b[^.]*\bstops?\b/i.test(s))return {belief:'carry',right:along.test(s)}
  if(slowing.test(s))return {belief:'fade',right:keeps.test(s)}
  return null
}

/** A sentence typed on the home page, waiting for My universe to open and hear it. */
export const spoken={text:''}
