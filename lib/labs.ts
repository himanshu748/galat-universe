export type Lab='cart'|'drop'|'glide'
export type Mode='base'|'control'|'split'
export const labs:Lab[]=['cart','drop','glide']
export function lesson(lab:Lab,hi:boolean){
  const t=(en:string,hn:string)=>hi?hn:en
  if(lab==='cart')return {
    name:t('Navgaon Station','नवगाँव स्टेशन'),title:t('Where will the ball land?','गेंद कहाँ गिरेगी?'),
    base:t('A moving cart throws a ball straight up. The ball lands back in the cart. Why?','चलती ट्रॉली गेंद को सीधा ऊपर उछालती है। गेंद वापस ट्रॉली में गिरती है। क्यों?'),
    a:t('The ball keeps moving forward at the speed it had when it was thrown.','उछलते समय गेंद की जो आगे की चाल थी, वही बनी रहती है।'),
    b:t('The ball always stays above the cart, whatever the cart does.','ट्रॉली कुछ भी करे, गेंद हमेशा उसके ऊपर रहती है।'),
    control:t('Use a faster cart','ट्रॉली तेज़ चलाएँ'),split:t('Brake while the ball is in the air','गेंद हवा में हो तब ब्रेक लगाएँ'),
    hint:t('The brakes grab the cart. Does anything grab the ball?','ब्रेक ट्रॉली को रोकते हैं। क्या गेंद को भी कुछ रोकता है?'),
    rule:t('A is right. The brakes slow only the cart. Nothing slows the ball, so it flies on and lands ahead.','A सही है। ब्रेक सिर्फ़ ट्रॉली को रोकते हैं। गेंद को कुछ नहीं रोकता, इसलिए वह आगे जाकर गिरती है।')}
  if(lab==='drop')return {
    name:t('Courtyard','आँगन'),title:t('Which ball lands first?','पहले कौन सी गेंद गिरेगी?'),
    base:t('Two balls of the same weight land together. What if one were twice as heavy? (There is no air to slow them.)','एक जैसे वज़न की दो गेंदें साथ गिरती हैं। अगर एक दोगुनी भारी हो तो? (यहाँ हवा नहीं है।)'),
    a:t('A ball twice as heavy gains speed twice as fast.','दोगुनी भारी गेंद दोगुनी तेज़ी से चाल पकड़ेगी।'),
    b:t('Heavy or light, both balls fall the same way.','भारी हो या हल्की, दोनों गेंदें एक जैसी गिरेंगी।'),
    control:t('Drop both from lower down','दोनों को नीचे से छोड़ें'),split:t('Make one ball twice as heavy','एक गेंद दोगुनी भारी करें'),
    hint:t('The Earth pulls the heavier ball harder. But is a heavy thing as easy to get moving?','पृथ्वी भारी गेंद को ज़्यादा ज़ोर से खींचती है। पर क्या भारी चीज़ को चलाना उतना ही आसान है?'),
    rule:t('B is right. The heavier ball is pulled twice as hard, but it is also twice as hard to get moving. So both land together.','B सही है। भारी गेंद पर खिंचाव दोगुना है, पर उसे चलाना भी दोगुना मुश्किल है। इसलिए दोनों साथ गिरती हैं।')}
  return {
    name:t('Cricket Lane','क्रिकेट गली'),title:t('What stops the puck?','गोटी को कौन रोकता है?'),
    base:t('A puck slides for 2 metres and stops. Why did it slow down?','एक गोटी 2 मीटर फिसलकर रुक जाती है। वह धीमी क्यों हुई?'),
    a:t('The ground rubs against it. On perfectly smooth ground it would keep going.','ज़मीन की रगड़ से। एकदम चिकनी ज़मीन पर वह चलती रहती।'),
    b:t('Moving things always slow down by themselves, even on perfectly smooth ground.','चलती चीज़ें अपने आप धीमी होती हैं, एकदम चिकनी ज़मीन पर भी।'),
    control:t('Push it more gently','हल्का धक्का दें'),split:t('Make the ground perfectly smooth','ज़मीन एकदम चिकनी करें'),
    hint:t('On perfectly smooth ground, what is left to slow the puck?','एकदम चिकनी ज़मीन पर गोटी को धीमा करने के लिए क्या बचा?'),
    rule:t('A is right. The rubbing slowed the puck. Take it away and the puck keeps going.','A सही है। गोटी रगड़ से धीमी हुई थी। रगड़ हटा दें तो वह चलती रहती है।')}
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
