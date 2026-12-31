import {test} from 'node:test'
import assert from 'node:assert/strict'
import {quality,pixelRatio,frameBudget} from '../app/navgaon/quality.ts'

test('a high density display cannot override memory, core or pixel limits',()=>{
  const low=quality(8,2,true)
  assert.equal(low.compact,true)
  assert.equal(quality(4,undefined,true).compact,true)
  assert.equal(quality(4,4,false).compact,true)
  const laptop=quality(4,undefined,false)
  assert.equal(laptop.compact,false)
  assert.equal(pixelRatio(laptop,860,573,1,1),1)
  assert.equal(quality(8,8,false).compact,false)
  for(const [w,h] of [[330,310],[640,450],[1800,760],[350,1200]]){
    const d=pixelRatio(low,w,h,3,1)
    assert.ok(d<=1.5&&d*Math.max(w,h)<=768)
    assert.ok(Math.floor(d*w)*Math.floor(d*h)<=280000)
  }
  assert.equal(pixelRatio(low,320,290,1,1),1)
})

test('an isolated stall leaves quality alone, sustained misses step down, recovery is gradual',()=>{
  const budget=frameBudget()
  function feed(ms,n){for(let i=0;i<n;i++)budget.sample(ms)}
  feed(50,7);feed(3300,1);feed(50,1)
  assert.equal(budget.scale,1)
  feed(50,7)
  assert.equal(budget.scale,.84)
  feed(65,50)
  assert.equal(budget.scale,.7)
  feed(33,149)
  assert.equal(budget.scale,.7)
  feed(33,1)
  assert.equal(budget.scale,.84)
  feed(33,200)
  assert.equal(budget.scale,1)
})
