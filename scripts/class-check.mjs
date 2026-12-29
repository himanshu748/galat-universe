// A local, disposable classroom. Run against npm run classroom.
import assert from 'node:assert/strict'
const endpoint='http://127.0.0.1:34765/api/classroom'
const stats=[]
let room
const clients=Array.from({length:31},(_,i)=>{
  let cookie
  return async(op,ver=0,val='')=>{
    const start=performance.now()
    const res=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json',...(cookie?{cookie}:{})},body:JSON.stringify({op,room,teacher:i===0,val,ver})})
    const data=await res.json()
    if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
    assert.equal(res.status,200,op+' '+data.error)
    if(op==='read')stats.push(performance.now()-start)
    return data
  }
})
const [host,...seats]=clients
const group=(op,ver=0,val=()=> '')=>Promise.all(seats.map((c,i)=>c(op,ver,val(i))))
let r=await host('create')
room=r.room
try{
  await group('join')
  assert.equal((await host('read')).seats,30)
  for(const lab of ['cart','drop','glide']){
    r=await host('lab',r.revision,lab)
    r=await host('open',r.revision)
    const answers=await group('answer',r.revision,i=>i%2?'a':'b')
    assert.ok(answers.every(x=>x.before===null))
    assert.ok((await group('read')).every(x=>x.received===30&&x.before===null))
    r=await host('reveal',r.revision)
    assert.deepEqual(r.before,[15,15])
    r=await host('test',r.revision,'split')
    assert.ok((await group('read')).every(x=>x.trial==='split'&&x.lab===lab))
    r=await host('revote',r.revision)
    await group('answer',r.revision,i=>i<25?'a':'b')
    r=await host('finish',r.revision)
    assert.ok((await group('read')).every(x=>x.stage==='results'&&x.after[0]===25&&x.after[1]===5))
    console.log(lab,'30/30 first votes, 30/30 second votes, correct paired counts')
  }
  console.log('Local server read p95 (ms), including HTTP and JSON',Math.ceil(stats.sort((a,b)=>a-b)[Math.ceil(stats.length*.95)-1]),'over',stats.length,'requests. Excludes polling delay.')
}finally{
  r=await host('read')
  assert.ok((await host('close',r.revision)).closed)
}
