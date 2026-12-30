import {createClient} from '@aws-amplifygen3/backend-client-js'
import {defaultProvider} from '@aws-sdk/credential-provider-node'
import {NextRequest,NextResponse} from 'next/server'
import {fail,localDemo,sameSite} from '../../../lib/teacher'
import {beliefs} from '../../../lib/galat'

export const runtime='nodejs'
export const dynamic='force-dynamic'
const awsCredentialsProvider=defaultProvider()
const cookie='gu_atlas'

async function atlas(vote:[string,boolean]|null){
  const backend=process.env.AMPLIFY_BACKEND_URL
  if(!backend&&!localDemo)return null
  const {data,error}=backend
    ?await (vote?createClient(backend,{awsCredentialsProvider}).rpc('gu_atlas_add',{belief:vote[0],moved:vote[1]})
      :createClient(backend,{awsCredentialsProvider}).rpc('gu_atlas_read'))
    :await (await import('../../../lib/local-class')).localAtlas(vote)
  if(error){console.error('Atlas backend',error.code);return null}
  return data
}
const show=(laws:unknown,cache:string)=>NextResponse.json({laws},{headers:{'Cache-Control':cache}})

export async function GET(){
  try{
    const laws=await atlas(null)
    return laws?show(laws,'public, max-age=10, s-maxage=20'):fail('offline',503)
  }catch{return fail('offline',503)}
}

// One answer per idea per browser. The cookie lists the ideas already counted.
export async function POST(req:NextRequest){
  if(!sameSite(req))return fail('denied',403)
  if(Number(req.headers.get('content-length'))>256)return fail('invalid')
  const body=await req.json().catch(()=>null)
  if(!body||!beliefs.includes(body.law)||typeof body.changed!=='boolean')return fail('invalid')
  try{
    const seen=(req.cookies.get(cookie)?.value??'').split('.').filter(s=>(beliefs as string[]).includes(s))
    const repeat=seen.includes(body.law)
    const laws=await atlas(repeat?null:[body.law,body.changed])
    if(!laws)return fail('offline',503)
    const answer=show(laws,'private, no-store')
    if(!repeat)answer.cookies.set(cookie,[...seen,body.law].join('.'),{path:'/api/atlas',httpOnly:true,sameSite:'strict',
      secure:req.headers.get('origin')?.startsWith('https:')??req.nextUrl.protocol==='https:',maxAge:60*60*24*90})
    return answer
  }catch{return fail('offline',503)}
}
