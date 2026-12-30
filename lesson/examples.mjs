// Original classroom cases with fictional observations.
export function sample(n=0,en=false){
 const t=(z,a)=>en?a:z
 const make=(topic,type,points,stem,options,key,reason)=>({type,points,stem,options,topic,key,reason})
 const boolean=t(['正確','不正確'],['True','False'])
 const base={id:'EXAMPLE'+(n+1)+(en?'EN':'HK'),minutes:10,author:n?'B02':'A01'}
 if(n===2)return {...base,author:'W14',title:t('哪個袋較保冷？','Which bag keeps water cool?'),subject:t('常識科 · 公平測試','General Studies · Fair tests'),
 context:t('學校旅行前，兩組同學把等量的水裝進相同的水瓶，在同一課室同時放入甲、乙兩個保冷袋。以下是模擬紀錄。\n甲瓶　開始時 4°C，20 分鐘後 10°C。\n乙瓶　開始時 8°C，20 分鐘後 12°C。','Before a school trip, two teams put equal amounts of water into identical bottles. They placed one in each insulated bag at the same time in the same classroom. These records are fictional.\nBottle A   Start 4°C, after 20 minutes 10°C.\nBottle B   Start 8°C, after 20 minutes 12°C.'),
 items:[
 make(t('讀取水溫','Reading temperatures'),'one',2,t('20 分鐘後，哪瓶水較涼？兩瓶水的溫度相差多少？','After 20 minutes, which bottle of water was cooler, and by how much?'),
 t(['甲瓶低 2°C','乙瓶低 2°C','甲瓶低 4°C','乙瓶低 4°C'],['A by 2°C','B by 2°C','A by 4°C','B by 4°C']),[0],
 t('甲瓶 10°C，乙瓶 12°C，相差 2°C。選 4°C 的同學可能比較了開始時的水溫。','A was at 10°C and B at 12°C. The gap was 2°C. A 4°C answer may come from comparing the starting readings.')),
 make(t('控制變量','Controlled variables'),'many',3,t('根據紀錄，兩組在測試中保持了哪些相同條件？','Which conditions did both teams keep the same in this trial?'),
 t(['水量','開始時的水溫','水瓶的款式','20 分鐘後的水溫'],['Amount of water','Starting water temperature','Type of bottle','Final water temperature']),[0,2],
 t('兩組用相同水瓶盛載等量的水。兩次讀數均有差異。選齊兩項且沒有多選才得 3 分。','They used identical bottles and equal amounts of water. The temperatures differed at both times. Award 3 marks for both choices and no others.')),
 make(t('公平測試與證據','Evidence in fair tests'),'short',5,t('兩瓶水各升溫多少？單憑這次紀錄，能公平比較兩個袋的保冷能力嗎？說明理由，並提出重測方法。','How much did the water in each bottle warm up? Can this trial alone fairly compare the two bags? Explain why and suggest a retest.'),[],[],
 t('甲升 6°C、乙升 4°C、未能判斷、起始水溫不同、改用相同起始水溫重測，各得 1 分。接受意思相同的表述。只算對兩個升幅便斷定乙袋較保冷，得 2 分。','Award 1 mark each for A rising by 6°C, B by 4°C, an inconclusive result, unequal starting temperatures and retesting with the same starting temperature. Accept equivalent explanations. Both rises followed by declaring B the winner earn 2 marks.'))]}
 if(n===1)return {...base,title:t('校外考察怎樣乘車？','Travelling to a field trip'),subject:t('數學 · 生活應用','Applied maths'),
 context:t('四名同學一起出發。甲線每人 8 元，車程 26 分鐘。乙線全車 40 元，車程 16 分鐘。兩線都要另加 5 分鐘步行，不用候車。兩車均有足夠座位。','Four pupils travel together. A costs $8 per person and takes 26 minutes on board. B costs $40 per vehicle and takes 16 minutes. Both add 5 minutes of walking, no waiting, and have enough seats.'),
 items:[
 make(t('總車費','Total fare'),'one',2,t('四人一起乘搭甲線，合共要付多少元？','How much do the four pay in total on A?'),['$8','$32','$40','$104'],[1],t('四人每人 8 元，合共 32 元。8 元只是一人的車費。','4 × $8 = $32. The $8 choice charges for one person only.')),
 make(t('時間與費用','Time and cost'),'many',3,t('哪些說法正確？','Which statements are true?'),t(['甲線全程需時 31 分鐘。','乙線每人需付 40 元。','乘搭乙線可節省 10 分鐘。','乙線比甲線便宜。'],['A takes 31 minutes in total.','B costs $40 per pupil.','B saves 10 minutes.','B is cheaper than A.']),[0,2],t('甲線 31 分鐘，乙線 21 分鐘。乙線按車收費，多付 8 元。','A takes 31 minutes, B takes 21. B costs $8 more for the group.')),
 make(t('按車收費','Per vehicle'),'bool',1,t('若只有三人同行，乘搭乙線的總車費維持不變。','If only three travel, the total fare on B is unchanged.'),boolean,[0],t('乙線按車收費，車費仍為 40 元。','B charges $40 for the vehicle.')),
 make(t('條件判斷','Constraints'),'short',4,t('小組只有 35 元，必須在 25 分鐘內抵達。能否辦到？請比較兩條路線。','With $35 and 25 minutes, can the group make the trip? Compare both routes.'),[],[],t('不能。甲線 32 元但需 31 分鐘；乙線 21 分鐘但需 40 元。每條路線正確列出車費和時間各得 1 分。','No. A costs $32 but takes 31 min. B takes 21 min but costs $40. One mark for each correct time and fare.'))]}
 return {...base,title:t('校園裏的兩盞燈','Two lamps at school'),subject:t('常識 · 小學科學','General Studies · Science'),
 context:t('模型小屋有兩盞相同的燈泡 A 和 B。兩燈並聯，各有一個開關，共用一組電池。假設電池穩定、電線完好，開始時兩燈都亮。','A model house has two identical lamps A and B in parallel. Each has its own switch. They share a steady battery. The wires work and both lamps are on.'),
 items:[
 make(t('並聯電路','Parallel circuits'),'one',2,t('只打開 A 支路的開關，使該支路斷開。兩盞燈會怎樣？','Opening the switch on branch A breaks that branch. What happens to the lamps?'),
 t(['兩盞燈都熄滅','只有 A 熄滅，B 仍亮着','只有 B 熄滅，A 仍亮着','兩盞燈都繼續亮着'],['Both go out','A goes out and B stays on','B goes out and A stays on','Both stay on']),[1],
 t('B 仍有完整的通路。「兩盞都熄滅」把並聯誤作串聯。','B still has a complete path. “Both go out” confuses parallel and series circuits.')),
 make(t('導體','Conductors'),'many',3,t('在低電壓模型中，哪些物件通常可以接通電路的缺口？假設物件乾燥、接觸良好。','Which objects can usually bridge a low-voltage model circuit? Assume dry materials and good contact.'),
 t(['裸銅線','塑膠尺','沒有塗層的鋼製萬字夾','橡皮擦'],['Bare copper wire','Plastic ruler','Uncoated steel clip','Eraser']),[0,2],t('銅和鋼在這個模型中能導電。塑膠和橡膠通常是絕緣體。須選對全部且沒有多選。','Copper and steel conduct. Plastic and rubber usually insulate. Select both metals and no extras.')),
 make(t('完整通路','Closed path'),'bool',1,t('取走共用的電池組後，只要兩個開關都閉合，兩盞燈便會亮。','With the shared battery removed, closing both switches will light both lamps.'),boolean,[1],t('電路失去電源，只有閉合的開關並不足夠。','Without the power source, closed switches alone cannot light the lamps.')),
 make(t('公平測試','Fair testing'),'short',4,t('現要比較串聯和並聯。寫出一項需要改變的條件和一項必須保持不變的條件，並說明理由。','Compare series and parallel circuits. What will you change and keep the same? Explain why.'),[],[],t('改變接法（1 分），保持電池電壓或燈泡規格相同（1 分），避免其他因素影響亮度（2 分）。其他合理控制也可接受。','Change the wiring (1), keep voltage or lamp type constant (1), so that other changes do not explain brightness (2). Accept equivalent controls.'))]}
}
export const scale=(en=false)=>en?[
 ['Concept & accuracy','Correct, with a clear learning goal','Check an incorrect premise','Check the intended concept','Sound with a small gap','Accurate and focused throughout'],
 ['Clarity','Enough information, unambiguous wording','Not answerable','Key condition missing','Answerable with a small edit','Self-contained and clear'],
 ['Thinking','Plausible alternatives or a meaningful task','Can guess from cues','Repeats a fact only','Tests a recognizable method','Reveals a specific misconception'],
 ['Marking','The key or guide makes scoring fair','Wrong key or criteria','Hard to mark consistently','Mostly clear how to score','Precise key or credit rules']
]:[
 ['概念準確','題意有明確重點，資料正確','概念有誤','重點含糊','大致正確，略有遺漏','準確，重點清晰'],
 ['題意清楚','資料足夠，條件明確','無法作答','欠缺關鍵條件','稍作修訂即可','條件完備，沒有歧義'],
 ['思考價值','錯項有理據或任務能引發思考','答案可從提示猜出','只需重述事實','可看出解題方法','能辨別具體誤解'],
 ['評分依據','正解或給分準則清楚合理','答案或準則有誤','難以一致評分','給分方法大致清楚','正解或給分準則明確']
]
