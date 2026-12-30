import {beliefs,code,facts,type Belief,type World} from '../../lib/galat'

export type Story={title:string,text:string}
const n=(value:number,digits=0)=>value.toFixed(digits)

export function idea(b:Belief,hi:boolean){
  const t=(en:string,hn:string)=>hi?hn:en
  return {
    heavy:{
      name:t('Heavier things fall faster','भारी चीज़ें जल्दी गिरती हैं'),
      law:t('Acceleration = g × mass','त्वरण = g × द्रव्यमान'),
      hook:t('Elephant breaks the sound barrier','हाथी ने आवाज़ की रफ़्तार तोड़ी'),
      where:t('Courtyard. Orange is your 2 kg ball. Blue is ours.','आँगन। नारंगी आपकी 2 किलो की गेंद है। नीली हमारी।'),
      company:t('Aristotle taught this. Schools repeated it for nearly 2,000 years.','अरस्तू यही सिखाते थे। क़रीब 2,000 साल तक स्कूलों में यही पढ़ाया गया।'),
      crackTitle:t('Your law argues with itself','आपका नियम ख़ुद से उलझता है'),
      crack:t('Tie a light brick to a heavy one. The light brick is slower, so it should hold the heavy one back. But the pair weighs more, so it should fall faster. Both can’t be true.','एक हल्की ईंट को भारी ईंट से बाँधिए। हल्की ईंट धीमी है, तो वह भारी को रोकेगी। पर दोनों मिलकर ज़्यादा भारी हैं, तो और जल्दी गिरेंगी। दोनों बातें सच नहीं हो सकतीं।'),
      proof:t('In 1971 David Scott dropped a 1.32 kg hammer and a feather on the Moon, where there is no air. They landed together.','1971 में डेविड स्कॉट ने चाँद पर, जहाँ हवा नहीं है, 1.32 किलो का हथौड़ा और एक पंख साथ छोड़े। दोनों साथ गिरे।'),
      source:'https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_15_feather_drop.html',by:'NASA'
    },
    carry:{
      name:t('Let go and it drops straight down','छोड़ो तो चीज़ सीधी नीचे गिरती है'),
      law:t('Sideways speed after release = 0','छूटने के बाद आगे की चाल = 0'),
      hook:t('Boy jumps on the spot, lands 205 m west','लड़का वहीं कूदा, 205 मीटर पश्चिम में गिरा'),
      where:t('Station. Orange is your ball. Blue is ours.','स्टेशन। नारंगी आपकी गेंद है। नीली हमारी।'),
      company:t('Ptolemy used this idea to argue that the Earth can’t spin. Anything thrown up would be left behind.','टॉलेमी ने इसी से कहा था कि पृथ्वी घूम नहीं सकती। ऊपर फेंकी हर चीज़ पीछे छूट जाती।'),
      crackTitle:t('You have already done this test','यह प्रयोग आप कर चुके हैं'),
      crack:t('Think of a smooth train ride. You pour tea, toss a coin, hop to your seat. Under your law the tea misses the cup by four metres. When did that last happen?','किसी आरामदायक रेल यात्रा को याद कीजिए। आप चाय डालते हैं, सिक्का उछालते हैं, सीट तक जाते हैं। आपके नियम से चाय कप से चार मीटर दूर गिरती। ऐसा पिछली बार कब हुआ था?'),
      proof:t('In 1640 Pierre Gassendi had a stone dropped from the mast of a moving galley off Marseille. It landed at the foot of the mast.','1640 में पिएर गासेंदी ने मार्से के पास चलते जहाज़ के मस्तूल से पत्थर गिरवाया। वह मस्तूल के ठीक नीचे गिरा।'),
      source:'https://arxiv.org/abs/1008.4239',by:'arXiv'
    },
    fade:{
      name:t('Things stop unless you keep pushing','धक्का न दो तो चीज़ें रुक जाती हैं'),
      law:t('Every moving thing loses 1 m/s each second','हर चलती चीज़ हर सेकंड 1 मी/से चाल खोती है'),
      hook:t('Moon stops after 17 minutes','17 मिनट में रुक गया चाँद'),
      where:t('Cricket Lane, no friction. Orange is your puck. Blue is ours.','क्रिकेट गली, बिना घर्षण। नारंगी आपकी गोटी है। नीली हमारी।'),
      company:t('Aristotle again. He held that whatever moves must be moved by something.','फिर से अरस्तू। उनका मानना था कि जो चलता है उसे कोई न कोई चलाता है।'),
      crackTitle:t('Slows down compared to what?','किसके मुक़ाबले धीमी?'),
      crack:t('A coin lies on a table in a moving train. To you it is at rest, so nothing should change. To someone on the platform it moves at 72 km/h, so it must run down. One coin can’t do both.','चलती ट्रेन की मेज़ पर एक सिक्का रखा है। आपके लिए वह रुका है, तो कुछ नहीं बदलना चाहिए। प्लेटफ़ॉर्म से वह 72 किमी/घंटा से चल रहा है, तो उसे धीमा होना चाहिए। एक सिक्का दोनों नहीं कर सकता।'),
      proof:t('Voyager 1 left Earth in 1977. It is still coasting at about 17 km/s with no engine pushing it along.','वॉयेजर 1 ने 1977 में पृथ्वी छोड़ी। वह बिना किसी इंजन के धक्के के आज भी क़रीब 17 किमी/से से चल रहा है।'),
      source:'https://science.nasa.gov/mission/voyager/voyager-1/',by:'NASA'
    }
  }[b]
}

function news(b:Belief,hi:boolean):[Story,Story,Story]{
  const t=(en:string,hn:string)=>hi?hn:en
  const s=(title:string,text:string):Story=>({title,text})
  if(b==='heavy')return [
    s(idea(b,hi).hook,t(
      `A 4,000 kg elephant stepped off the school roof and hit the courtyard at ${n(facts.elephant)} m/s, almost twice the speed of sound. In our universe the same 4.9 m fall ends at 9.8 m/s.`,
      `4,000 किलो का हाथी स्कूल की छत से उतरा और ${n(facts.elephant)} मी/से की चाल से आँगन में गिरा। यह आवाज़ की चाल से लगभग दोगुनी है। हमारे यूनिवर्स में 4.9 मी की यही गिरावट 9.8 मी/से पर ख़त्म होती है।`)),
    s(t('Mango leaf takes 14 seconds to land','आम का पत्ता 14 सेकंड में गिरा'),t(
      `The 5 g leaf left the same roof. The crowd lost interest after ten seconds.`,
      `5 ग्राम का पत्ता उसी छत से चला था। दस सेकंड बाद भीड़ ऊब गई।`)),
    s(t('Two bricks tied together speed up','बाँधते ही तेज़ हुईं दो ईंटें'),t(
      `One brick lands in ${n(facts.brick,2)} s. Tie two with thread and they land in ${n(facts.bricks,2)} s. Nobody knows who told the bricks.`,
      `एक ईंट ${n(facts.brick,2)} से में गिरती है। धागे से बँधी दो ईंटें ${n(facts.bricks,2)} से में। ईंटों को किसने बताया, कोई नहीं जानता।`))]
  if(b==='carry')return [
    s(idea(b,hi).hook,t(
      `The ground in Lucknow moves at 415 m/s as the Earth turns. He was off it for half a second. His mother has asked him to stop hopping.`,
      `पृथ्वी के घूमने से लखनऊ की ज़मीन 415 मी/से से चलती है। वह बस आधा सेकंड हवा में था। माँ ने कूदने से मना कर दिया है।`)),
    s(t('Chai lands four metres behind the cup','कप से चार मीटर पीछे गिरी चाय'),t(
      `The express was doing 72 km/h. The tea was poured from 20 cm and missed by ${n(facts.tea,1)} m.`,
      `ट्रेन 72 किमी/घंटा से चल रही थी। चाय 20 सेमी ऊपर से डाली गई और ${n(facts.tea,1)} मी दूर गिरी।`)),
    s(t('One hop, ten metres of train','एक छलाँग और दस मीटर ट्रेन पार'),t(
      `A 30 cm hop moved a passenger ${n(facts.hop,1)} m towards the back. Hopping is now banned in the front coach.`,
      `30 सेमी की छलाँग से एक यात्री ${n(facts.hop,1)} मी पीछे पहुँच गया। अगले डिब्बे में कूदना मना है।`))]
  return [
    s(idea(b,hi).hook,t(
      `With nothing pushing it, the Moon lost 1 m/s every second and ran out of speed. It is now falling towards Earth. Schools will close early.`,
      `धक्का न मिलने से चाँद हर सेकंड 1 मी/से धीमा हुआ और रुक गया। अब वह पृथ्वी की ओर गिर रहा है। स्कूल जल्दी बंद होंगे।`)),
    s(t('Voyager 1 parks in empty space','ख़ाली अंतरिक्ष में रुका वॉयेजर 1'),t(
      `The probe was doing 17 km/s. It used up its motion in ${n(facts.voyager,1)} hours.`,
      `यान 17 किमी/से से चल रहा था। ${n(facts.voyager,1)} घंटे में उसकी चाल ख़त्म हो गई।`)),
    s(t('Kite and clouds freeze over village','गाँव के ऊपर थमे पतंग और बादल'),t(
      `No push, no drift. The sky over Navgaon has not moved since morning.`,
      `धक्का नहीं तो चाल नहीं। नवगाँव का आसमान सुबह से वैसा ही है।`))]
}

/** Lead story, then up to three smaller ones, drawn from every active law. */
export function frontPage(w:World,hi:boolean):Story[]{
  const on=beliefs.filter(b=>w[b]).map(b=>news(b,hi))
  if(!on.length)return hi?[
    {title:'नवगाँव में कुछ अजीब नहीं हुआ',text:'गेंद ट्रॉली में लौटी। दो ईंटें साथ गिरीं। चाँद अपनी जगह है। आज अख़बार की तीन प्रतियाँ बिकीं।'}
  ]:[{title:'Nothing strange happens in Navgaon',text:'The ball came back to the cart. Two bricks landed together. The Moon is still there. This paper sold three copies.'}]
  const [first,...rest]=on
  return rest.length===2?[first[0],rest[0][0],rest[1][0],first[1]]
    :rest.length?[first[0],rest[0][0],first[1],rest[0][1]]:first
}

export const paperName=(hi:boolean)=>hi?'नवगाँव टाइम्स':'The Navgaon Times'
export const paperLine=(w:World,hi:boolean)=>hi?`यूनिवर्स ${code(w)}  ·  क़ीमत: एक ग़लत जवाब`:`Universe ${code(w)}  ·  Price: one wrong answer`

/** Draw the page as a picture so it can be saved or sent to a friend. */
export async function paperImage(w:World,hi:boolean,address:string,photo=''):Promise<Blob>{
  await document.fonts.ready
  const picture=photo?await new Promise<HTMLImageElement|null>(done=>{
    const i=new Image();i.onload=()=>done(i);i.onerror=()=>done(null);i.src=photo
  }):null
  const W=1080,H=1350,edge=72
  const canvas=document.createElement('canvas')
  canvas.width=W;canvas.height=H
  const c=canvas.getContext('2d')!
  const serif=hi?'Jakarta,"Noto Sans Devanagari","Kohinoor Devanagari",sans-serif':'Fraunces,Georgia,serif'
  const plain='Jakarta,"Noto Sans Devanagari","Kohinoor Devanagari",sans-serif'
  c.fillStyle='#f7f0dd';c.fillRect(0,0,W,H)
  c.fillStyle='#1d2430'
  function wrap(text:string,x:number,y:number,width:number,size:number,font:string,step:number,colour='#1d2430'){
    c.font=font.replace('$',String(size));c.fillStyle=colour
    let line=''
    for(const word of text.split(' ')){
      const next=line?line+' '+word:word
      if(line&&c.measureText(next).width>width){c.fillText(line,x,y);y+=step;line=word}else line=next
    }
    c.fillText(line,x,y)
    return y+step
  }
  const rule=(y:number,h=3)=>{c.fillStyle='#1d2430';c.fillRect(edge,y,W-edge*2,h)}
  c.textAlign='center'
  c.font=`${hi?'800':'italic 600'} 92px ${serif}`;c.fillText(paperName(hi),W/2,150)
  rule(186,5);c.font=`650 27px ${plain}`;c.fillText(paperLine(w,hi),W/2,228);rule(250)
  c.textAlign='left'
  const [lead,...rest]=frontPage(w,hi)
  let y=wrap(lead.title,edge,350,W-edge*2,hi?78:84,`800 $px ${plain}`,hi?100:90)
  if(picture){
    c.filter='sepia(.45) contrast(1.05)'
    const cut=picture.width*.44
    c.drawImage(picture,0,(picture.height-cut)/2,picture.width,cut,edge,y-48,W-edge*2,(W-edge*2)*.44)
    c.filter='none'
    y+=(W-edge*2)*.44+20
  }
  y=wrap(lead.text,edge,y-18,W-edge*2,34,`500 $px ${plain}`,48,'#39414d')
  y-=14
  for(const story of rest.slice(0,2)){
    if(y>H-270)break
    rule(y,2)
    y=wrap(story.title,edge,y+58,W-edge*2,42,`800 $px ${plain}`,50)
    y=wrap(story.text,edge,y-6,W-edge*2,29,`500 $px ${plain}`,40,'#39414d')
  }
  c.fillStyle='#c33c10';c.fillRect(0,H-104,W,104)
  c.fillStyle='white';c.font=`750 29px ${plain}`
  c.fillText(hi?'आपका ग़लत जवाब सही होता तो?':'What if your wrong answer were right?',edge,H-42)
  c.textAlign='right';c.font=`600 23px ${plain}`;c.fillText(address,W-edge,H-42)
  return new Promise((done,fail)=>canvas.toBlob(b=>b?done(b):fail(Error('No image')),'image/png'))
}
