// Fictional observations. Only the classroom passage, title and pupil-edited items
// go on the quiz. The prompts below are scaffolds, never supplied answers.
export const inquiryIDs=['lunch','shade']
export function plan(id,en=false){
 const t=(z,a)=>en?a:z
 if(id==='lunch')return {
  title:t('小息後，垃圾少了嗎？','Less waste after recess?'),
  subject:t('常識 · 環境與生活','General Studies · Environment'),
  context:t('葵青區一所小學舉行「自備食物盒周」。環保大使在同一個小息後點算操場垃圾桶內的即棄小食包裝。以下是模擬紀錄。\n上星期三　出席 120 人，包裝 72 件。\n本星期三　出席 100 人，包裝 40 件。\n兩天的小息同樣長。這次沒有點算課室內的垃圾。','A Kwai Tsing primary school held a Bring Your Own Box week. Pupils counted disposable snack wrappers in playground bins after the same recess. These records are fictional.\nLast Wednesday · 120 present, 72 wrappers.\nThis Wednesday · 100 present, 40 wrappers.\nBoth breaks lasted the same time. Classroom bins were not counted.'),
  prompts:[
   [t('讀取紀錄','Reading data'),t('問一個要比較兩天紀錄才可回答的問題。設計一個把人數當成包裝數的錯項。','Ask for a comparison across the two days. Include one option that confuses attendance and wrapper counts.')],
   [t('證據與推論','Evidence and inference'),t('寫出四個觀察或推論，讓同學選出紀錄足以支持的說法。想想沒有點算的地方。','Offer four observations or claims. Which ones do the records support? Consider where pupils did not count.')],
   [t('改善調查','Improving a survey'),t('要求同學引用數字，說明調查的一項限制，再提出改善方法。把 5 分分配給這三部分。','Ask for figures, one limitation and an improvement. Divide five marks between these three parts.')]
  ]
 }
 if(id==='shade')return {
  title:t('校園哪裏較涼快？','Where is it cooler?'),
  subject:t('常識 · 校園探究','General Studies · Enquiry'),
  context:t('沙田區一所小學想為午息增設座位。學生在同一天、同一時間，以同款溫度計在離地一米處量度氣溫。以下是模擬紀錄。\n上午十時　樹蔭下 26°C，露天球場 28°C。\n中午十二時　樹蔭下 28°C，露天球場 32°C。\n兩處都有足夠空間，學生暫時只量度了一天。','A Sha Tin primary school is choosing a spot for lunch benches. On the same day pupils measured both sites at matching times with identical thermometers one metre above the ground. These records are fictional.\n10 am · Under the tree 26°C, open court 28°C.\nNoon · Under the tree 28°C, open court 32°C.\nBoth sites have enough room. The class has only one day of data.'),
  prompts:[
   [t('比較氣溫','Comparing temperatures'),t('指定一個時段，問兩地的溫差。用另一個時段的數字設計一個容易混淆的選項。','Name a time and ask about the difference between the sites. Make one distractor using the other time.')],
   [t('公平比較','Fair comparisons'),t('設定幾項量度方法，請同學選出能令比較公平的做法。每個選項只改一個條件。','Propose ways to measure temperatures. Which make the comparison fair? Vary just one condition per choice.')],
   [t('用證據作決定','Using evidence'),t('要求同學建議座位位置、引用正午兩個讀數和說明還需要甚麼證據。列出 5 分的分配。','Ask where to put benches, for both noon readings and for more evidence. Explain how the five marks are awarded.')]
  ]
 }
 return null
}
export function coaching(p,q,en){
 for(const key of inquiryIDs){
  const source=plan(key,en)
  const other=plan(key,!en)
  if(![source.context,other.context].includes(p.context))continue
  const i=source.prompts.findIndex(([topic],n)=>q.topic===topic||q.topic===other.prompts[n][0])
  if(i>=0)return source.prompts[i][1]
 }
 return ''
}
