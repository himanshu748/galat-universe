import test from 'node:test'
import assert from 'node:assert/strict'
import {makeLocalClass} from '../lib/local-class.ts'

test('practice class and atlas in Postgres',async t=>{
 const db=await makeLocalClass()
 t.after(()=>db.close())
 const call=async(actor,op,ver=0,val='',room='p1',invite=null)=>
   (await db.query('select gu_dispatch($1,$2,$3,$4,$5,$6) as d',[room,actor,op,ver,val,invite])).rows[0].d
 await t.test('eleven simulated learners vote, a real one can join, and the result is labelled',async()=>{
   const start=await call('host','practice')
   assert.deepEqual([start.stage,start.seats,start.host,start.practice],['lobby',11,true,true])
   assert.equal((await call('me','join')).practice,true)
   assert.equal((await call('stranger','open',1)).error,'denied')
   const open=await call('host','open',1)
   assert.equal(open.received,11);assert.equal(open.before,null)
   await call('me','answer',2,'b')
   assert.deepEqual((await call('host','reveal',2)).before,[4,8])
   await call('host','test',3,'split')
   assert.equal((await call('host','revote',4)).received,11)
   await call('me','answer',5,'a')
   const end=await call('host','finish',5)
   assert.deepEqual(end.after,[10,2]);assert.equal(end.switched,6)
 })
 await t.test('the next lab starts clean and favours its own rule',async()=>{
   await call('host','lab',6,'drop')
   await call('host','open',7)
   assert.deepEqual((await call('host','reveal',8)).before,[7,4])
   assert.equal((await call('host','close',9)).closed,true)
   assert.equal((await db.query('select * from gu_seats')).rows.length,0)
 })
 await t.test('a real class has no simulated learners, and practice rooms have their own cap',async()=>{
   const real=await call('teacher','create',0,'','r1','invite')
   assert.deepEqual([real.seats,real.practice],[0,false])
   assert.equal((await call('teacher','open',1,'','r1')).received,0)
   for(let i=0;i<40;i++)assert.equal((await call('h'+i,'practice',0,'','cap'+i)).seats,11)
   assert.equal((await call('late','practice',0,'','cap-late')).error,'busy')
   assert.equal((await call('teacher','create',0,'','r2','invite2')).stage,'lobby')
 })
 await t.test('the atlas counts totals and refuses anything else',async()=>{
   const add=async(law,moved)=>(await db.query('select gu_atlas_add($1,$2) as d',[law,moved])).rows[0].d
   await add('heavy',true);await add('heavy',true)
   const rows=await add('heavy',false)
   assert.deepEqual(rows.find(r=>r.law==='heavy'),{law:'heavy',kept:1,changed:2})
   assert.equal(await add('flat',true),null);assert.equal(await add('heavy',null),null)
   assert.equal(rows.length,3)
   for(const role of ['anon','authenticated']){
     await db.exec('reset role; set role '+role)
     await assert.rejects(db.query('select * from gu_atlas'))
     await assert.rejects(db.query("select gu_atlas_add('heavy',true)"))
     await db.exec('reset role; set role service_role')
   }
 })
})
