import test from 'node:test'
import assert from 'node:assert/strict'
import {beliefs,code,facts,hear,ours,readWorld,worldLink,worldMotion} from '../lib/galat.ts'
const near=(a,b,d=.005)=>assert.ok(Math.abs(a-b)<=d,`${a} should be ${b}`)

test('our universe has no gap between the two predictions',()=>{
  for(let t=0;t<=2;t+=.1){
    const m=worldMotion(ours,t)
    for(const k of ['ball','one','two','puck'])assert.equal(m[k].real,m[k].odd)
  }
})
test('each law changes its own landmark and leaves the others alone',()=>{
  const carry=worldMotion({...ours,carry:true},1)
  assert.equal(carry.cart,3);assert.equal(carry.ball.odd,0);assert.equal(carry.ball.real,3);assert.equal(carry.puck.odd,carry.puck.real)
  const heavy=worldMotion({...ours,heavy:true},Math.SQRT1_2)
  near(heavy.two.odd,0);near(heavy.two.real,2.45);assert.equal(heavy.one.odd,heavy.one.real)
  const fade=worldMotion({...ours,fade:true},2)
  assert.equal(fade.puck.odd,2);assert.equal(fade.puck.real,4)
})
test('newspaper numbers follow from the laws',()=>{
  near(facts.hop,9.9,.01);near(facts.tea,4.04,.01);near(facts.spin,205,1)
  near(facts.moon,17.03,.01);near(facts.voyager,4.72,.01);assert.equal(facts.puck,2)
  near(facts.elephant,619.8,.1);near(facts.leaf,14.14,.01);near(facts.brick,1);near(facts.bricks,.707,.001)
})
test('all eight universes survive a shared link and bad codes do not',()=>{
  for(let i=0;i<8;i++){
    const w=Object.fromEntries(beliefs.map((b,k)=>[b,!!(i>>k&1)]))
    assert.deepEqual(readWorld(worldLink(w)),w);assert.equal(code(w).length,3)
  }
  assert.deepEqual(readWorld('#galat'),ours)
  for(const bad of ['#galat-2','#galat-11','#galat-1111','#lab',''])assert.equal(readWorld(bad),null)
})
test('ideas in English, Hindi and Hinglish become the right law',()=>{
  const say={
    'Heavier things fall faster':['heavy',false],
    'bhaari cheez pehle girti hai':['heavy',false],
    'भारी चीज़ें पहले गिरती हैं':['heavy',false],
    'heavy and light things land together':['heavy',true],
    'भारी और हल्की गेंद साथ गिरेंगी':['heavy',true],
    'If I jump in a train I land behind':['carry',false],
    'a ball dropped from a moving bus goes straight down':['carry',false],
    'चलती ट्रेन में कूदो तो पीछे गिरोगे':['carry',false],
    'the ball lands back in the cart with it':['carry',true],
    'Everything stops if you stop pushing':['fade',false],
    'A moving ball always slows down and stops':['fade',false],
    'बिना धक्के के हर चीज़ रुक जाती है':['fade',false],
    'dhakka mat do to cheez ruk jaati hai':['fade',false],
    'a sliding puck keeps moving forever without a push':['fade',true]
  }
  for(const [text,[belief,right]] of Object.entries(say))assert.deepEqual(hear(text),{belief,right},text)
  for(const text of ['','hi','I like mangoes'])assert.equal(hear(text),null,text)
})
