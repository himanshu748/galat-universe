import {readFileSync} from 'node:fs'
import {request} from '@playwright/test'
import assert from 'node:assert/strict'
// Explicit opt-in. This creates short-lived test rooms on a live preview.
if(process.argv[2]!=='https://preview-wyu3--galat-universe.amplify.app')throw new Error('Use only the project preview')
if(!/^https:\/\/preview-[a-z0-9-]+--galat-universe\.amplify\.app$/.test(process.argv[2]||''))
  throw new Error('Pass the HTTPS preview origin from Amplify without a trailing slash.')
const base=process.argv[2]
const host=await request.newContext({baseURL:base,extraHTTPHeaders:{Origin:base}})
const learner=await request.newContext({baseURL:base,extraHTTPHeaders:{Origin:base}})
const send=async(client,op,room,teacher=true,ver=0,val='')=>{
  const r=await client.post('/api/classroom',{data:{op,room,teacher,ver,val}})
  assert.equal(r.status(),200)
  return await r.json()
}
const rooms=[]
try {
  const [teacher]=JSON.parse(readFileSync(0,'utf8'))
  const signed=await host.post('/api/teacher',{data:{op:'login',email:teacher.email,password:teacher.password}})
  assert.equal(signed.status(),200)
  for(let i=0;i<2;i++)rooms.push((await send(host,'create')).room)
  const [first,second]=rooms
  await send(learner,'join',first,false)
  await send(learner,'join',second,false)
  await send(host,'open',first,true,1)
  await send(learner,'answer',first,false,2,'a')
  await send(host,'lab',second,true,1,'drop')
  const left=await send(learner,'read',first,false)
  const right=await send(learner,'read',second,false)
  assert.deepEqual([left.lab,left.stage,left.first,left.before,left.seats],['cart','vote','a',null,1])
  assert.deepEqual([right.lab,right.stage,right.first,right.received,right.seats],['drop','lobby',null,0,1])
  console.log('PASS cart vote and courtyard lobby stayed independent')
}finally{
  for(const room of rooms){
    const r=await send(host,'read',room)
    assert.equal((await send(host,'close',room,true,r.revision)).closed,true)
    console.log('Closed synthetic room')
  }
  await host.post('/api/teacher',{data:{op:'logout'}})
  await learner.dispose()
  await host.dispose()
}
