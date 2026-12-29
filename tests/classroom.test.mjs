import test from 'node:test'
import assert from 'node:assert/strict'
import {makeLocalClass} from '../lib/local-class.ts'

test('SQL classroom lifecycle with 30 learners and an independent room',async t=>{
 const db=await makeLocalClass()
 t.after(()=>db.close())
 const call=async(actor,op,ver=0,val='',room='alpha')=>
   (await db.query('select gu_class($1,$2,$3,$4,$5) as data',[room,actor,op,ver,val])).rows[0].data
 const teacher=(...args)=>call('teacher',...args)
 const all=(f)=>Promise.all(Array.from({length:30},(_,i)=>f('child'+i,i)))
 await t.test('rooms are isolated and only teachers control the stage',async()=>{
   assert.equal((await teacher('create')).stage,'lobby')
   await call('other','create',0,'','beta')
   await all(id=>call(id,'join'))
   assert.equal((await call('child1','join')).seats,30)
   assert.equal((await call('child1','open',1)).error,'denied')
   assert.equal((await call('child1','read',0,'','beta')).error,'denied')
   assert.equal((await call('other','read',0,'','beta')).seats,0)
 })
 await t.test('blind votes, retry safety, stale lock, no late additions',async()=>{
   await teacher('open',1)
   const votes=await all((id,i)=>call(id,'answer',2,i<12?'a':'b'))
   assert.ok(votes.every(v=>!v.before&&!v.after&&v.first))
   assert.equal((await teacher('read')).before,null)
   assert.equal((await call('child0','answer',2,'a')).received,30)
   assert.equal((await call('child0','answer',2,'b')).error,'voted')
   assert.deepEqual((await teacher('reveal',2)).before,[12,18])
   assert.equal((await call('child1','answer',2,'a')).error,'stale')
   assert.equal((await call('new','join')).error,'locked')
 })
 await t.test('requires divergent paths, reports paired results and supports next round',async()=>{
   await teacher('test',3,'control')
   assert.equal((await teacher('revote',4)).error,'invalid')
   await teacher('test',4,'split')
   await teacher('revote',5)
   await all((id,i)=>i!==29?call(id,'answer',6,i<25?'a':'b'):null)
   assert.equal((await teacher('read')).after,null)
   const result=await teacher('finish',6)
   assert.deepEqual(result.before,[12,17])
   assert.deepEqual(result.after,[25,4])
   assert.equal(result.switched,13)
   const next=await teacher('lab',7,'drop')
   assert.equal(next.round,2)
   assert.equal(next.seats,30)
   assert.equal((await call('child1','read')).first,null)
   assert.equal((await call('child1','answer',6,'a')).error,'stale')
 })
 await t.test('closing deletes responses, expiry disallows access and a new room purges expired rows',async()=>{
   assert.equal((await teacher('close',8)).closed,true)
   assert.equal((await teacher('read')).error,'ended')
   assert.equal((await db.query('select * from gu_seats')).rows.length,0)
   await db.exec("update gu_rooms set expires=now()-interval '1 minute'")
   assert.equal((await call('other','read',0,'','beta')).error,'ended')
   await teacher('create')
   assert.equal((await db.query('select * from gu_rooms')).rows.length,1)
 })
 await t.test('direct anonymous and signed-in browser roles have no table or RPC access',async()=>{
   for(const role of ['anon','authenticated']){
     await db.exec('reset role; set role '+role)
     await assert.rejects(db.query('select * from gu_rooms'),/permission denied/)
     await assert.rejects(teacher('read'),/permission denied/)
   }
 })
})

test('account rooms, concurrent limits and timer-only expiry',async t=>{
  const db=await makeLocalClass()
  t.after(()=>db.close())
  const rpc=async(who,op,id='none',ver=0,v='')=>(await db.query(
    'select gu_dispatch($1,$2,$3,$4,$5,$6) as data',[id,who,op,ver,v,op==='create'?id:null])).rows[0].data
  const sweep=async()=>(await db.query('select gu_expire() as n')).rows[0].n
  const many=await Promise.all(['r1','r2','r3','r4'].map(id=>rpc('one','create',id)))
  assert.equal(many.filter(r=>r.host).length,3)
  assert.equal(many.filter(r=>r.error==='host_limit').length,1)
  assert.equal((await rpc('two','create','other')).host,true)
  assert.deepEqual((await rpc('two','list')).rooms.map(r=>r.room),['other'])
  assert.equal((await rpc('two','close','r1',1)).error,'denied')
  for(const id of ['r1','other']){
    const state=await rpc('guest','join',id)
    assert.equal(state.invitation,undefined)
    await rpc(id==='r1'?'one':'two','open',id,1)
    await rpc('guest','answer',id,2,'b')
  }
  assert.equal(await sweep(),0)
  await db.exec("update gu_rooms set expires=now()-interval '1 second' where id='r1'")
  assert.equal(await sweep(),1)
  assert.equal(await sweep(),0)
  assert.deepEqual((await db.query('select room,initial from gu_seats')).rows,[{room:'other',initial:'b'}])
  assert.equal((await rpc('one','list')).rooms.length,2)
  assert.equal((await rpc('one','create','new')).host,true)
  await db.exec("update gu_rooms set expires=now() where id='other'")
  assert.equal((await rpc('guest','read','other')).error,'ended')
  assert.equal((await db.query('select * from gu_seats')).rows.length,0)
  for(const role of ['anon','authenticated']){
    await db.exec('reset role;set role '+role)
    await assert.rejects(sweep(),/permission denied/)
    await assert.rejects(rpc('one','list'),/permission denied/)
  }
})
