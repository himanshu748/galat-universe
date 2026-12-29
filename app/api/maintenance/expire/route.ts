import {timingSafeEqual} from 'node:crypto'
import {createClient} from '@aws-amplifygen3/backend-client-js'
import {defaultProvider} from '@aws-sdk/credential-provider-node'
import {NextRequest} from 'next/server'
import {localDemo,reply,fail} from '../../../../lib/teacher'
export const runtime='nodejs'
const awsCredentialsProvider=defaultProvider()
export async function POST(req:NextRequest){
  const secret=process.env.GU_EXPIRY_KEY
  const supplied=Buffer.from(req.headers.get('x-gu-expiry')||'')
  if(!secret||secret.length<32||supplied.length!==Buffer.byteLength(secret)||!timingSafeEqual(supplied,Buffer.from(secret)))return fail('denied',403)
  try{
    const backend=process.env.AMPLIFY_BACKEND_URL
    if(localDemo)return reply({removed:await (await import('../../../../lib/local-class')).localSweep()})
    if(!backend)return fail('offline',503)
    const {data,error}=await createClient(backend,{awsCredentialsProvider}).rpc('gu_expire',{})
    if(error||!Number.isInteger(data))return fail('offline',503)
    console.info('Classroom expiry sweep completed',data)
    return reply({removed:data})
  }catch{return fail('offline',503)}
}
