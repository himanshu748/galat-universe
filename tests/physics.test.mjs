import { test } from 'node:test'
import assert from 'node:assert/strict'
import {sample,duration,trials} from '../lib/physics.ts'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' != '+b)
test('every landing and apex matches the analytical solution',()=>{
  for(const k of trials) {
    const T=duration(k)
    assert.equal(sample(k,0).height,0)
    near(sample(k,T/2).height,9.8*T*T/8)
    near(sample(k,T).height,0)
    for(const fps of [15,30,60,120]){
      for(let i=0; i<fps; i++){
        let frame=sample(k,T*i/fps)
        assert.ok(frame.height>=0)
        near(frame.gap, Math.abs((frame.a-frame.cart)-(frame.b-frame.cart)))
      }
    }
  }
})
test('constant speed and height controls never separate the two laws',()=>{
  for(const [k,x] of [['cruise',3],['fast',5],['high',3.75]]){
    for(let i=0;i<=100;i++)near(sample(k,duration(k)*i/100).gap,0)
    near(sample(k,duration(k)).a,x)
  }
})
test('cart brakes after launch then remains still',()=>{
  for(const [t,x] of [[0,0],[.25,.75],[.5,1.3125],[.75,1.5],[1,1.5]]){
    const s=sample('brake',t)
    near(s.cart,x);near(s.a,3*t);near(s.b,s.cart)
  }
  near(sample('brake',1).gap,1.5)
})
test('accelerating cart gets ahead of the released ball',()=>{
  const end=sample('speedup',1)
  near(end.a,3);near(end.b,4);near(end.gap,1)
})
test('times clamp at release and landing and non-finite input is rejected',()=>{
  assert.equal(sample('fast',-1).t,0)
  assert.equal(sample('high',5).t,1.25)
  assert.throws(()=>sample('cruise',NaN),RangeError)
})

import {drop,glide,gravitySettings,worldSeed} from '../lib/labs.ts'
test('courtyard fall and landing times across gravity presets',()=>{
  for(const g of gravitySettings){
    const a=drop('split',1,g)
    near(a.ta,Math.sqrt(4.9/g)); near(a.tb,Math.sqrt(9.8/g))
    near(a.a,0);near(a.b,0)
    near(drop('base',1,g).ta,drop('base',1,g).tb)
    near(drop('control',1,g).ta,drop('control',1,g).tb)
    near(duration('brake',g),9.8/g)
    near(sample('brake',1,g).a,3*9.8/g)
  }
})
test('sliding never reverses after rest and no-friction trial diverges',()=>{
  near(glide('base',1).b,2)
  near(glide('control',.5).b,.5)
  near(glide('control',1).b,.5)
  near(glide('split',1).a,4)
  near(glide('split',1).b,2)
})
test('challenge IDs accept only known versions, labs and gravity presets',()=>{
  assert.deepEqual(worldSeed('#v1-drop-2'),{lab:'drop',setting:2})
  for(const bad of ['#v2-drop-1','#v1-cart-4','#v1-foo-0','#v1-glide-1x'])assert.equal(worldSeed(bad),null)
})
