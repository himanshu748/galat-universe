import {NextRequest} from 'next/server'
import {demoOnly,endpoint,publicKey,reply,fail,sessionNames,sameSite,verifiedTeacher} from '../../../lib/teacher'
export const runtime='nodejs'
export async function POST(req:NextRequest){
  if(!sameSite(req))return fail('denied',403)
  if(Number(req.headers.get('content-length'))>4096)return fail('invalid')
  const body=await req.json().catch(()=>null)
  if(!body)return fail('invalid')
  const op=body.op
  if(demoOnly&&op==='status')return reply({demo:true})
  if(!endpoint||!publicKey)return fail('offline',503)
  try{
    if(op==='status'){
      const teacher=await verifiedTeacher(req)
      return reply({signedIn:!!teacher,email:teacher?.email})
    }
    const origin=req.headers.get('origin')
    if(!origin)return fail('denied',403)
    const back=origin+'/classroom'
    const email=typeof body.email==='string'?body.email.trim():''
    const password=typeof body.password==='string'?body.password:''
    if(['login','register','forgot'].includes(op)&&(!email.includes('@')||email.length>254))return fail('invalid')
    if(['login','register','reset'].includes(op)&&(!password||password.length>128||(op!=='login'&&password.length<12)))return fail('password')
    const headers=new Headers({apikey:publicKey,'content-type':'application/json',origin:new URL(endpoint).origin})
    let path:string,payload:object
    switch(op){
      case 'login': path='sign-in/email';payload={email,password};break
      case 'register':path='sign-up/email';payload={email,password,name:'Teacher',callbackURL:back};break
      case 'forgot':path='request-password-reset';payload={email,redirectTo:back};break
      case 'reset':
        if(typeof body.token!=='string'||!body.token||body.token.length>1024)return fail('expired')
        path='reset-password';payload={token:body.token,newPassword:password};break
      case 'logout':{
        path='sign-out';payload={}
        const session=sessionNames.map(n=>req.cookies.get(n)).find(c=>c?.value)
        if(session)headers.set('cookie',session.name+'='+encodeURIComponent(session.value))
        break
      }
      default:return fail('invalid')
    }
    const res=await fetch(endpoint+'/auth/'+path,{method:'POST',headers,body:JSON.stringify(payload),
      cache:'no-store',redirect:'error',signal:AbortSignal.timeout(18000)})
    if(!res.ok&&!(op==='logout'&&res.status===401)){
      const code=(await res.json().catch(()=>({})))?.code
      if(res.status===429)return fail('limit',429)
      if(res.status>=500)return fail('offline',503)
      if(code==='EMAIL_NOT_VERIFIED')return fail('verify',403)
      if(op==='login')return fail('credentials',401)
      if(op==='reset')return fail('expired')
      if(op==='register'&&code==='USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL')return reply({ok:true})
      return fail('invalid')
    }
    const response=reply({ok:true})
    if(op==='logout'){
      for(const name of sessionNames)response.cookies.set(name,'',{httpOnly:true,sameSite:'lax',secure:name.startsWith('__'),path:'/',maxAge:0})
    }
    if(op==='login'){
      for(const line of res.headers.getSetCookie()){
        const [pair,...attributes]=line.split(';')
        const name=pair.slice(0,pair.indexOf('=')).trim(),value=pair.slice(pair.indexOf('=')+1)
        if(!sessionNames.includes(name)||!value)continue
        const age=attributes.find(x=>x.trim().toLowerCase().startsWith('max-age='))?.split('=')[1]
        response.cookies.set(name,decodeURIComponent(value),{httpOnly:true,sameSite:'lax',secure:name.startsWith('__')||origin.startsWith('https:'),path:'/',maxAge:Number(age)||undefined})
        return response
      }
      return fail('offline',503)
    }
    return response
  }catch{return fail('offline',503)}
}
