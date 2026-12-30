// Local prompts only. No answers, identities or other workspace data cross the app boundary.
export const materialIDs=['010','011','012','013']
export function material(id,en=false){
 const t=(a,b)=>en?b:a
 const make=(title,subject,topic,context,challenge,type='one')=>({title,subject,topic,context,challenge,type})
 switch(id){
  case '010':return make(t('一家四口過海','A family of four'),t('數學 · 香港交通','Maths · Transport'),t('按人收費','Fare per passenger'),
   t('灣仔至尖沙咀的小輪單程票價如下。星期一至五（公眾假期除外）成人 5 元，小童 2.9 元。星期六、日及公眾假期成人 6.5 元，小童 3.9 元。兩名成人與兩名小童的總預算為 20 元。資料取自運輸署渡輪服務詳情，2026 年 12 月。','Wan Chai to Tsim Sha Tsui, one way. Mon–Fri except public holidays, $5 per adult and $2.90 per child. Sat, Sun and public holidays, $6.50 and $3.90. Two adults and two children have $20. Transport Department ferry details, Dec 2026.'),
   t('讓同伴比較兩個日子的總車船費。想一個合理的錯項，例如忽略小童票價。','Ask for the totals on two different days. Think of a plausible mistake such as ignoring child fares.'))
  case '011':return make(t('校園報的兩根棒','Two bars in the paper'),t('數學 · 數據新聞','Maths · Data'),t('百分比的分母','Percentage base'),
   t('根據環保署資料，香港每日平均堆填的都市固體廢物由 2023 年的 10,884 公噸降至 2024 年的 10,510 公噸。校園報的棒形圖縱軸卻由 10,000 公噸開始。','The Environmental Protection Department reported that average daily municipal solid waste sent to landfills in Hong Kong went from 10,884 tonnes in 2023 to 10,510 tonnes in 2024. A school newspaper started its bar chart at 10,000 tonnes.'),
   t('請同伴判斷一個標題是否公平。在評卷本列出棒長變化與實際數量變化的兩個分母。','Ask classmates to judge a headline. Record the two different denominators in your marking guide.'),'short')
  case '012':return make(t('哪盞燈還亮着？','Which lamp stays on?'),t('常識 · 小學科學','General Studies · Science'),t('完整通路','Complete paths'),
   t('甲、乙兩座模型小屋都使用 3 V 電池組及相同的兩盞燈 A 和 B。甲屋採用串聯，乙屋採用並聯。起初所有燈都亮着。現在分別取走兩座小屋的燈 A。假設電池電壓穩定，接點良好。','Model houses X and Y each have a 3 V supply and two identical lamps A and B. X is wired in series, Y in parallel. All lamps start on. Remove lamp A from each house. Assume steady voltage and good connections.'),
   t('設計一道題目，區分能解釋通路的人和只會猜亮或不亮的人。','Design an item that distinguishes tracing a complete path from guessing whether a lamp lights.'))
  case '013':return make(t('一幅有根據的《江雪》','Winter on the river'),t('中國語文 · 古詩','Chinese · Poetry'),t('詩句與想像','Textual evidence'),
   t('柳宗元《江雪》\n千山鳥飛絕，萬徑人蹤滅。\n孤舟蓑笠翁，獨釣寒江雪。\n兩位同學為這首詩作畫，一位在遠山上畫了一群飛鳥，另一位只在江面畫一艘小船。','Liu Zongyuan, 江雪\n千山鳥飛絕，萬徑人蹤滅。\n孤舟蓑笠翁，獨釣寒江雪。\nOne pupil paints birds above the mountains. Another shows a solitary boat.'),
   t('要求同伴引用詩句。先寫下可接受的不同解讀，再訂評分準則。','Ask for a quotation. Consider other defensible readings before setting marks.'),'short')
  default:return null
 }
}
