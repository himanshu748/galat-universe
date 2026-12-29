import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compare,example,exportReport} from '../lib/reality.ts'
test('measured launch speed, independent horizontal predictions and expected gap',()=>{
  const d=compare(example())
  assert.equal(d.velocity,3)
  assert.equal(d.pxPerMetre,200)
  assert.equal(d.result,'a')
  assert.equal(d.rmsA,0)
  assert.equal(d.rows.at(-1).a-d.rows.at(-1).b,300)
  assert.equal(d.separated,2)
})
test('a steady catch, excessive uncertainty and too few samples are inconclusive',()=>{
  assert.equal(compare(example(false)).result,'unclear')
  assert.equal(compare({...example(),precision:25}).result,'unclear')
  const trial=example()
  trial.marks=trial.marks.slice(0,5).concat(trial.marks.slice(-4))
  assert.equal(compare(trial).result,'unclear')
  assert.throws(()=>exportReport(trial,'local-video',1120,560))
})
test('following motion is recognized and mixed observations do not force a winner',()=>{
  const input=example()
  input.marks[4].x+=8
  for(let i=6;i<input.marks.length;i+=2)input.marks[i].x=input.marks[i-1].x+8
  assert.equal(compare(input).result,'b')
  input.marks.at(-1).x+=300
  assert.equal(compare(input).result,'unclear')
})
test('reverse direction, unit conversion and unrelated vertical changes',()=>{
  const a=example()
  a.marks=a.marks.map(m=>({...m,x:1120-m.x,y:m.y+42}))
  a.cm=50
  assert.equal(compare(a).velocity,-1.5)
  assert.equal(compare(a).result,'a')
  assert.equal(exportReport(a,'synthetic-brake',1120,560).source,'synthetic-brake')
})
test('reject invalid scale, repeated frames and mismatched sample times',()=>{
  const a=example()
  assert.equal(compare({...a,cm:0}),null)
  assert.equal(compare({...a,fps:NaN}),null)
  a.marks[5].frame++
  assert.equal(compare(a),null)
  a.marks[5].frame=a.marks[6].frame=12
  assert.equal(compare(a),null)
})

import {locate} from '../lib/marker.ts'
test('image matching declines low contrast and duplicate candidates',()=>{
  const frame=()=>({width:120,height:80,data:new Uint8ClampedArray(120*80*4)})
  const before=frame(),after=frame()
  const point={x:30,y:30}
  const track=()=>locate(before,after,point,120,80)
  assert.equal(track(),null)
  function draw(f,x){
    for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){
      const i=((30+a)*120+x+b)*4
      f.data[i]=248;f.data[i+1]=192;f.data[i+2]=100
    }
  }
  draw(before,30);draw(after,65)
  assert.ok(Math.abs(track().x-65)<=1)
  draw(after,25)
  assert.equal(track(),null)
})
