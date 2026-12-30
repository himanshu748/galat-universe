import {createHash, randomBytes} from 'node:crypto'
import {createClient} from '@aws-amplifygen3/backend-client-js'
import {defaultProvider} from '@aws-sdk/credential-provider-node'
import {NextRequest} from 'next/server'
import {demoOnly,localDemo,reply,fail,sameSite,verifiedTeacher} from '../../../lib/teacher'

export const runtime='nodejs'
const awsCredentialsProvider=defaultProvider()
const token=()=>randomBytes(24).toString('base64url')
const digest=(text:string)=>createHash('sha256').update(text).digest('hex')
const valid=(value:unknown):value is string=>typeof value==='string' && /^[A-Za-z0-9_-]{32}$/.test(value)
const actions=['create','join','read','open','answer','reveal','test','revote','finish','lab','close','list']
const values=['','a','b','control','split','cart','drop','glide']

export async function POST(req:NextRequest){
  if(!sameSite(req))return fail('denied',403)
  if(Number(req.headers.get('content-length'))>1024)return fail('invalid')
  const body=await req.json().catch(()=>null)
  if(!body || !actions.includes(body.op))return fail('invalid')
  const {op,ver=0,val=''}=body
  // A practice class needs no account. Its host is an anonymous cookie, like a learner seat.
  const practice=body.practice===true
  const room=op==='create'||op==='list'?token():body.room
  if(!valid(room)||!Number.isSafeInteger(ver)||ver<0||ver>2147483647||!values.includes(val))return fail('invalid')
  const host=op==='create'||op==='list'||(op!=='join'&&body.teacher===true)
  const rid=digest(room)
  const key='gu_'+(host?'h_':'s_')+rid.slice(0,20)
  const backend=process.env.AMPLIFY_BACKEND_URL
  if(!backend&&!localDemo)return fail('offline',503)
  try{
    let actor:string,identity=''
    if(host&&!demoOnly&&!practice){
      const user=await verifiedTeacher(req)
      if(!user)return fail('login',401)
      actor=digest('teacher:'+user.id)
    }else{
      if(op==='list')return reply({rooms:[]})
      const prior=req.cookies.get(key)?.value
      identity=op==='create'?token():valid(prior)?prior:op==='join'?token():''
      if(!identity)return fail('denied',403)
      actor=digest(room+identity)
    }
    const invite=op==='create'&&!demoOnly&&!practice?room:null
    const step=op==='create'&&practice?'practice':op
    const {data,error}=backend
      ?await createClient(backend,{awsCredentialsProvider}).rpc('gu_dispatch',{rid,actor,op:step,ver,val,invite})
      :await (await import('../../../lib/local-class')).localClass([rid,actor,step,ver,val,invite])
    if(error||!data){
      console.error('Classroom backend',error?.code)
      return fail('offline',503)
    }
    const result=Array.isArray(data)?data[0]:data
    if(result.error)return fail(result.error,result.error==='denied'?403:result.error==='ended'?410:409)
    if(op==='list')return reply(result)
    const answer=reply({...result,room,account:host&&!demoOnly&&!practice})
    if(identity&&(op==='create'||op==='join'||op==='close')){
      answer.cookies.set(key,identity,{path:'/api/classroom',httpOnly:true,sameSite:'strict',
        secure:req.headers.get('origin')?.startsWith('https:') ?? req.nextUrl.protocol==='https:',maxAge:op==='close'?0:5400})
    }
    return answer
  }catch{return fail('offline',503)}
}
