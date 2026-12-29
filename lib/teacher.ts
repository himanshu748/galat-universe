import {createServerAuth} from '@aws-amplifygen3/auth-js/server'
import {NextRequest,NextResponse} from 'next/server'

export const localDemo=!process.env.AMPLIFY_BACKEND_URL && process.env.GU_LOCAL_CLASS==='1'
const fixture=localDemo&&process.env.GU_AUTH_FIXTURE==='1'
export const demoOnly=localDemo&&!fixture
export const endpoint=fixture?'http://127.0.0.1:34769':process.env.AMPLIFY_BACKEND_URL
export const publicKey=fixture?'local-test':process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY
export const sessionNames=['__Host-amplifygen3.session_token','__Secure-amplifygen3.session_token','amplifygen3.session_token']
export const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
export const fail=(error:string,status=400)=>reply({error},status)
export function sameSite(req:NextRequest){
  const origin=req.headers.get('origin')
  return req.headers.get('content-type')?.split(';')[0].trim()==='application/json'&&
    (!req.headers.has('sec-fetch-site')||req.headers.get('sec-fetch-site')==='same-origin')&&
    (!origin||(URL.canParse(origin)&&new URL(origin).host===req.headers.get('host')))
}
export async function verifiedTeacher(req:NextRequest){
  if(!endpoint||!publicKey)throw Error('Authentication unavailable')
  if(!sessionNames.some(name=>req.cookies.get(name)?.value))return null
  const auth=createServerAuth({baseUrl:endpoint+'/auth',publishableKey:publicKey,cookies:req.headers.get('cookie')||'',
    fetch:(input,init)=>fetch(input,{...init,cache:'no-store',signal:AbortSignal.timeout(8500)})})
  const {data,error}=await auth.getUser()
  if(error&&error.status!==401&&error.status!==403)throw Error('Session check unavailable')
  const user=data?.user
  return !error&&user?.id&&user.emailVerified===true?user:null
}
