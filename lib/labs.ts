export type Lab='cart'|'drop'|'glide'
export type Mode='base'|'control'|'split'
export const labs:Lab[]=['cart','drop','glide']
export function lesson(lab:Lab,hi:boolean){
  const t=(en:string,hn:string)=>hi?hn:en
  if(lab==='cart')return {
    name:t('Navgaon Station','नवगाँव स्टेशन'),title:t('Two theories. One catch.','दो अनुमान। एक नतीजा।'),
    base:t('A ball tossed straight up lands back in a steady cart. Why?','समान चाल से चलती ट्रॉली से ऊपर उछाली गेंद वापस उसमें क्यों गिरती है?'),
    a:t('The ball keeps its forward launch speed.','गेंद की आगे की चाल वही रहती है।'),
    b:t('The ball always follows the cart.','गेंद हमेशा ट्रॉली के ठीक ऊपर रहती है।'),
    control:t('Start faster','तेज़ चलाएँ'),split:t('Hit the brakes','ब्रेक लगाएँ'),
    hint:t('After launch, what could slow the ball down?','उछलने के बाद गेंद की चाल कौन घटाएगा?'),
    rule:t('A fits. The brakes slow the cart alone. With no horizontal force, the ball keeps its launch speed.','A सही है। ब्रेक केवल ट्रॉली पर लगते हैं। क्षैतिज बल के बिना गेंद की आगे की चाल वही रहती है।')}
  if(lab==='drop')return {
    name:t('Courtyard','आँगन'),title:t('Which ball lands first?','पहले कौन सी गेंद गिरेगी?'),
    base:t('Two identical balls land together. Without air resistance, does mass matter?','दो एक जैसी गेंदें साथ गिरती हैं। हवा का प्रतिरोध न हो तो क्या द्रव्यमान से फ़र्क पड़ता है?'),
    a:t('Double the mass and the ball accelerates twice as fast.','दोगुने द्रव्यमान से त्वरण दोगुना होगा।'),
    b:t('Both accelerate equally, even with different masses.','अलग द्रव्यमान पर भी दोनों का त्वरण बराबर होगा।'),
    control:t('Lower both balls','दोनों की ऊँचाई घटाएँ'),split:t('Double one mass','एक का द्रव्यमान दोगुना करें'),
    hint:t('A heavier ball feels more force. What else doubles?','भारी गेंद पर बल बढ़ा। और क्या दोगुना हुआ?'),
    rule:t('B fits. Doubling the mass doubles the gravitational force and the inertia. Acceleration stays the same.','B सही है। द्रव्यमान दोगुना होने पर गुरुत्व बल और जड़त्व दोनों दोगुने होते हैं। त्वरण नहीं बदलता।')}
  return {
    name:t('Cricket Lane','क्रिकेट गली'),title:t('What stops the puck?','गोटी को कौन रोकता है?'),
    base:t('A puck sliding at 2 m/s stops after 2 m. Why does it slow down?','2 मी/से से फिसलती गोटी 2 मीटर बाद रुकती है। उसकी चाल क्यों घटती है?'),
    a:t('Friction slows it. Remove friction and it keeps moving.','घर्षण से चाल घटती है। इसके बिना गोटी चलती रहेगी।'),
    b:t('Motion fades at the same rate on every surface.','हर सतह पर गोटी की चाल एक ही दर से घटेगी।'),
    control:t('Start slower','धीरे शुरू करें'),split:t('Remove friction','घर्षण हटाएँ'),
    hint:t('What horizontal force is left on the smooth lane?','चिकनी गली में कौन सा क्षैतिज बल बचा?'),
    rule:t('A fits. With no friction or drag, the puck keeps moving at 2 m/s. It travels 4 m in 2 s.','A सही है। घर्षण और हवा के प्रतिरोध के बिना गोटी 2 मी/से से चलती रहती है। 2 सेकंड में 4 मीटर।')}
}
export function drop(mode:Mode,p:number,gravity=9.8){
  const h=mode==='control'?2.45:4.9
  const mass=mode==='split'?2:1
  const end=Math.sqrt(2*h/gravity)
  const t=Math.min(1,Math.max(0,p))*end
  // Compare arrival times rather than final heights. Both rest on the ground.
  return {h,mass,t,ta:end/Math.sqrt(mass),tb:end,a:Math.max(0,h-gravity/2*t*t*mass),b:Math.max(0,h-gravity/2*t*t)}
}
export function glide(mode:Mode,p:number){
  const speed=mode==='control'?1:2
  const t=Math.min(1,Math.max(0,p))*2
  const moving=Math.min(t,speed)
  const b=speed*moving-moving*moving/2
  return {t,speed,a:mode==='split'?speed*t:b,b}
}

export const gravitySettings=[9.8,12.25,14.7]
export function worldSeed(hash:string){
  const match=/^#v1-(cart|drop|glide)-([012])$/.exec(hash)
  if(!match)return null
  return {lab:match[1] as Lab,setting:Number(match[2])}
}
