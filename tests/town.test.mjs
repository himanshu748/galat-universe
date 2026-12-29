import {test} from 'node:test'
import assert from 'node:assert/strict'
import {preset,mapLink} from '../lib/navgaon.ts'
import {townMotion} from '../lib/townMotion.ts'
import {gravitySettings} from '../lib/labs.ts'
test('Earth starts tied, stronger gravity shortens the two flights differently',()=>{
  assert.equal(townMotion(9.8,0).fall,1)
  assert.equal(townMotion(9.8,0).airtime,1)
  const s=townMotion(14.7,.74)
  assert.ok(s.airtime<.74&&s.fall>.74)
  assert.equal(s.cart.height,0)
  assert.ok(s.balls.b>.86&&s.balls.b<.89)
  assert.equal(s.puck.a,1.48)
})
test('map holds endpoints and horizontal glide is independent of gravity',()=>{
  for(const g of gravitySettings){
    const s=townMotion(g,3)
    assert.deepEqual(s,townMotion(g,2))
    assert.equal(s.puck.a,4)
    assert.ok(s.balls.b<1e-8)
    assert.equal(s.cart.a,3*s.airtime)
    assert.equal(townMotion(g,-3).t,0)
  }
})
test('map opens only at valid gravity presets',()=>{
  for(let i=0;i<3;i++)assert.equal(preset(mapLink(i)),i)
  assert.equal(preset('#navgaon'),0)
  for(const h of ['#navgaon-3','#navgaon-a','#navgaon-12','#navgaon-1-2'])assert.equal(preset(h),null)
})
