import {loadFigure} from './figure.mjs'
import {imagePDF,lines} from './room/sheet-pdf.mjs'
import {overview,packet,points,detail,letter,label,focusNote} from './profile.mjs'
import {scale} from './examples.mjs'
export const types=en=>en?{one:'One choice',many:'Select all that apply',bool:'True or false',short:'Short answer'}:{one:'單選',many:'多選（選出所有正確項目）',bool:'是非',short:'短答'}
const navy='#172845',slate='#46526b',pane='#f3f3fc',green='#08735f',pageW=595,pageH=842
const fit=x=>x===null?'—':x+'%'
export async function folio(kind,value,en=false,demo=false){
 const bank=kind==='bank',card=kind==='card',standings=kind==='standings'
 if(bank)kind='key'
 const correction=kind==='correction'
 if(correction&&(value.pending||value.items.some(q=>q.status==='pending')))throw Error('Incomplete marking')
 await document.fonts?.ready
 const t=(z,a)=>en?a:z
 const sheet=bank?t('全班題庫 · 教師專用','All questions · Teacher only'):{card:t('我的競答成績表','My scorecard'),standings:t('競答結果 · 教師專用','Quiz results · Teacher only'),correction:t('個人訂正卷','Correction sheet'),quiz:t('同學試卷','Student quiz'),answer:t('個人答卷','My response'),key:t('教師評卷本 · 內含答案','Teacher · answer key'),report:t('教師班級總覽','Class overview'),feedback:t('給出題者的回饋','For the question writer')}[kind]
 const color=kind==='key'?'#a42e25':kind==='answer'||kind==='feedback'||correction?green:'#4c36ac'
 const responseInk=correction?'#284f94':color
 const form=kind==='answer'?value.form:kind==='feedback'?value.paper:kind==='report'?null:value
 const content=bank?'':kind==='key'||kind==='quiz'?packet(kind,value):kind==='answer'?packet(kind,value.reply):''
 const c=document.createElement('canvas')
 c.width=3*pageW;c.height=3*pageH
 const ctx=c.getContext('2d',{alpha:false})
 if(!ctx)throw Error('Canvas unavailable')
 ctx.scale(3,3);ctx.textBaseline='top'
 const font=(size,weight)=>{ctx.font=weight+' '+size+'px -apple-system,BlinkMacSystemFont,system-ui,"PingFang HK","Microsoft JhengHei",sans-serif'}
 const rect=(x,y,w,h,ink)=>{ctx.fillStyle=ink;ctx.fillRect(x,y,w,h)}
 const draw=(text,x,y,size=11,ink=navy,weight=450,align='left')=>{
  font(size,weight);ctx.fillStyle=ink;ctx.textAlign=align;ctx.fillText(String(text),x,y)
 }
 const completed=[]
 let y=0
 const left=38,right=557,bottom=782
 function newPage(){
  rect(0,0,pageW,pageH,'#fff');rect(left,31,5,19,color)
  draw('DD365   /   014',left+12,33,10,color,800)
  draw((demo?t('示例班   /   ','Sample class   /   '):'')+sheet,right,31,12,color,720,'right')
  rect(left,57,right-left,1,color)
  rect(left,797,right-left,0.7,'#b8bdcd')
  const stamp=correction?form.id+'   ·   '+form.code:form?form.id:'014'
  const handoff={quiz:t('在 014「同學作答」開啟原始 PDF。重新列印的版本不能匯入。','Open the original PDF in 014 · Take. Reprints cannot be imported.'),key:t('只交教師。請在 014「全班評閱」開啟原始 PDF。','Teachers only. Import this original PDF in 014 · Review.'),answer:t('請把原始 PDF 交給教師，在 014「全班評閱」開啟。','Send the original PDF to your teacher for 014 · Review.')}
  draw(stamp+'   ·   '+(bank?t('含全部正解，請勿派發。','All answers included. Keep private.'):(handoff[kind]||t('課堂回饋用','Formative feedback'))),left,806,9,slate)
  draw(String(completed.length+1).padStart(2,'0'),right,805,10,navy,700,'right');y=72
 }
 async function flush(){
  if(completed.length>=(bank?600:45))throw Error('Too many pages')
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',bank?.8:.91))
  if(!blob)throw Error('Canvas export failed')
  completed.push(blob)
 }
 const check=async h=>{if(y+h>bottom){await flush();newPage()}}
 // Each text group stays on one page unless a single group is taller than A4.
 const paragraph=(text,opts={})=>{
  const {size=11.5,ink=navy,bold=440,indent=0,width=right-left-indent,leading=size*1.46}=opts
  font(size,bold)
  return lines(ctx,String(text).replace(/\n{3,}/g,'\n\n'),width).map(line=>({h:leading,paint:Y=>draw(line,left+indent,Y,size,ink,bold)}))
 }
 const gap=h=>({h,paint:()=>{}})
 const rule={h:10,paint:Y=>rect(left,Y+1,right-left,.55,'#c5c9d7')}
 const block=async items=>{
  const h=items.reduce((sum,b)=>sum+b.h,0)
  await check(h<=bottom-72?h:Math.min(105,h))
  for(const part of items){await check(part.h);part.paint(y);y+=part.h}
 }
 const title=(str,meta)=>block([...paragraph(str,{size:20,bold:780,leading:27}),gap(3),...paragraph(meta,{size:10.5,ink:color,bold:650}),gap(10)])
 const cap=(a,b='')=>({h:24,paint:Y=>{rect(left,Y,right-left,19,pane);draw(a,left+7,Y+3,10.5,color,740);draw(b,right-7,Y+3,10.5,color,730,'right')}})
 try{
 newPage()
 if(card||standings){
  const pct=n=>n===null?'—':n+'%'
  const score=p=>p.earned+' / '+p.total+'    '+pct(p.pct)
  await title(value.title,card?value.alias+'    ·    '+(value.total?score(value):t('全部為練習','Practice only')):t('全班平均 ','Class mean ')+pct(value.average))
  await block([...paragraph(t('自出題只供練習，不列入分母。未答計零分。名次按個人得分率計算，同分並列。','Own items are practice. Missed items earn zero. Ranks use percentage scores, with ties.'),{size:10,ink:slate}),gap(9)])
  if(value.challenge?.eligible){
   const {correct,eligible}=value.challenge
   await block([...paragraph(t('全班答對人次 ','Class correct ')+correct+' / '+eligible+'    ·    '+Math.round(1000*correct/eligible)/10+'%    ·    '+t('目標 70%','Goal 70%'),{ink:green,bold:660}),gap(8)])
  }
  if(card){
   if(value.rank)await block([...paragraph(t('名次 ','Rank ')+value.rank+' / '+value.ranked),gap(10)])
   for(const [i,q] of value.items.entries()){
    const item=q.question
    const marks=q.own?t('練習','Practice'):q.earned+' / '+q.total
    const choices=ids=>ids.map(j=>letter(j)+'   '+item.options[j]).join('   ·   ')
    await block([cap('Q'+(i+1),marks),...paragraph(item.stem,{bold:680}),
      ...paragraph(t('我的作答　','My answer  ')+(choices(q.picks)||t('未答','Missed'))),
      ...paragraph(t('正解　','Key  ')+choices(item.key),{ink:green,bold:650}),gap(12)])
   }
  }else{
   const sorted=[...value.players].sort((a,b)=>(a.rank??Infinity)-(b.rank??Infinity))
   const columns=[left+9,262,341,435,523]
   function dataRow(cells,top,heading=false){
    cells.forEach((text,j)=>draw(text,columns[j],top,heading?10:10.5,heading?color:navy,heading||j===0?700:500,j?'center':'left'))
   }
   for(const [i,p] of sorted.entries()){
    font(10.5,700)
    const alias=lines(ctx,p.alias,171),height=Math.max(23,alias.length*15+7)
    if(!i||y+height>bottom){
     await check(24+height)
     rect(left,y,right-left,23,pane)
     dataRow(t(['班內代號','名次','得分','得分率','未答'],['Nickname','Rank','Score','Score %','Missed']),y+5,true)
     y+=24
    }
    const points=p.total?p.earned+' / '+p.total:t('練習','Practice')
    dataRow([alias[0],p.rank?'#'+p.rank:'—',points,pct(p.pct),p.missed],y+4)
    for(let k=1;k<alias.length;k++)draw(alias[k],columns[0],y+4+15*k,10.5,navy,700)
    y+=height;rect(left,y-1,right-left,.45,'#d3ddea')
   }
   for(const [i,q] of value.items.entries())await block([gap(10),cap('Q'+(i+1),pct(q.pct)),
    ...paragraph(q.stem,{bold:650}),...paragraph((q.eligible?t('答對 ','Correct ')+q.correct+' / '+q.eligible+t('    未答 ','    Missed ')+q.missed:t('只供練習','Practice only'))+t('    正解 ','    Key ')+label(q.key)),
    ...paragraph(q.choices.map((n,j)=>letter(j)+'   '+n).join('      '),{size:10.5,ink:slate})])
  }
 }else if(kind==='report'){
  const m=overview(value)
  await title(t('出題與作答概況','Design and attainment'),t('試卷 ','Papers ')+value.length+'   /   '+t('已評答卷 ','Graded ')+m.graded+'   /   '+t('待評答卷 ','Pending ')+m.pending+(m.voided?t('　不計分 ','　Unscored ')+m.voided:'')+'   /   '+t('答卷平均 ','Mean ')+fit(m.average)+'   /   '+t('出題平均 ','Design ')+(m.quality??'—')+'/12')
  await block([...paragraph(t('答卷平均只計已完成評閱的答卷，各卷等權。不同試卷難度各異，不宜用作排名。','Each fully marked response counts equally. Papers vary in difficulty. Do not use this as a ranking.'),{size:10.5,ink:slate}),gap(13)])
  for(const [i,x] of value.entries()){
   const d=m.details[i],p=x.paper
   await block([cap(p.author+'    /    '+p.id,t('出題 ','Design ')+(d.quality??'—')+'/12      '+t('均分 ','Mean ')+fit(d.average)),
    ...paragraph(p.title,{bold:740}),...paragraph((d.total?t('計分滿分 ','Adjusted total ')+d.total:t('全卷不計分','Unscored'))+'    '+(d.items.map((o,k)=>o.decision?'Q'+(k+1)+(o.voided?t(' 撤題',' void'):' → '+label(o.key)):'').filter(Boolean).join('   ')),{size:10,ink:slate}),...paragraph(t('已評 ','Graded ')+d.complete+'    '+t('待評 ','Pending ')+d.pending+'    '+t('需澄清題號 ','Flags ')+(d.items.map((o,k)=>o.flags?'Q'+(k+1)+' × '+o.flags:'').filter(Boolean).join('   ')||'—'),{ink:slate,size:10}),gap(7)])
  }
  const table=async (head,rows)=>{
   let first=true
   for(const cells of rows){
    const h=cells.reduce((n,c)=>n+c.h,0)
    if(first||y+h>bottom){
     await check(h+27)
     await block([gap(3),head])
     first=false
    }
    await block(cells)
   }
  }
  const cue=m.focus.filter(row=>row.flags||row.pct!==null&&row.pct<100).slice(0,3)
  const percentBar=(x,Y,w,pct)=>{
   rect(x,Y+3.3,w,6,'#e2e6f0')
   if(pct!==null)rect(x,Y+3.3,w*pct/100,6,color)
   draw(fit(pct),x+w+49,Y,10.5,navy,680,'right')
  }
  await table(cap(t('先討論哪一題？','Discussion starters'),t('要求澄清　／　已評　／　得分率','Flags   /   Marked   /   Points earned')),cue.map(j=>{
   const p=value[j.i].paper
   const name=p.author+'   ·   '+p.id+'   /   Q'+(j.k+1)
   const line=paragraph(name,{width:268,bold:680,size:10.2})
   return [{h:Math.max(18,line.length*15),paint:Y=>{
    line.forEach((r,i)=>r.paint(Y+15*i))
    draw(j.flags+'      /      '+j.graded,368,Y,10.5,slate,600,'right')
    percentBar(405,Y,95,j.pct)
   }}]
  }))
  await table(cap(t('考核重點','Learning focus'),t('已得分 ／ 已評滿分　·　待評　　　得分率','Points / Maximum    ·    Pending          % earned')),m.topics.map(s=>{
   const lines=paragraph(s.topic,{width:223,size:10.5})
   return [{h:Math.max(18,lines.length*16),paint:Y=>{
    lines.forEach((r,i)=>r.paint(Y+i*16))
    draw((s.total?s.sum+' / '+s.total:'—')+'     ·     '+s.pending,379,Y,10.5,slate,520,'right')
    percentBar(405,Y,95,s.pct)
   }}]
  }))
  if(m.untagged)await block([...paragraph(focusNote(m.untagged,en),{size:10,ink:slate}),gap(7)])
  const headers={h:24,paint:Y=>{
   rect(left,Y,right-left,19,pane)
   ;[t('代號','Code'),t('出卷數','Written'),t('出題均分','Design mean'),t('已評答卷','Graded'),t('待評','Pending'),t('不計分','Void'),t('答卷平均','Mean %')].forEach((v,i)=>draw(v,[45,170,260,341,406,469,550][i],Y+3,10.2,color,740,i?'right':'left'))
  }}
  await table(headers,m.contributors.map((s,i)=>{
   const scores=s.designs.map(id=>m.details[id].quality).filter(v=>v!==null)
   const rated=scores.length?Math.round(10*scores.reduce((n,v)=>n+v,0)/scores.length)/10+'/12':'—'
   return [{h:17,paint:Y=>{
    if(i%2)rect(left,Y-2,right-left,16,'#f7f8fb')
    ;[s.code,s.designs.length,rated,s.marks.length,s.pending,s.voided,fit(s.average)].forEach((v,j)=>
     draw(v,[45,170,260,341,406,469,550][j],Y,10.2,j===2?green:j?slate:navy,j===0||j===2||j===6?670:510,j?'right':'left'))
   }}]
  }))
  await block([gap(3),...paragraph(t('相同代號合併顯示。出題均分只計四項準則都已評核的試卷。橫線表示暫無分數。','Matching codes are grouped. Design means count fully rated papers only. A dash indicates no mark.'),{size:9,ink:slate})])
 }else if(kind==='feedback'){
  const d=detail(value)
  await title(form.title,t('出題代號 ','Author ')+form.author+'    ·    '+t('出題質素 ','Design ')+(d.quality??'—')+'/12')
  for(const [i,criteria] of scale(en).entries()){
   const v=value.rubric[i]
   await block([cap(criteria[0],v===-1?t('待評','Pending'):v+' / 3'),...paragraph(v===-1?criteria[1]:criteria[v+2]),gap(8)])
  }
  await block([cap(t('教師回饋','Teacher feedback')),...paragraph(value.comment||'—'),gap(10)])
  await block([cap(t('哪些題目值得再看？','Items to revisit'),t('全對／已評 · 要求澄清','Full marks / graded · flags')),
    ...d.items.flatMap((o,i)=>paragraph('Q'+(i+1)+'    '+(form.items[i].topic.trim()||types(en)[form.items[i].type])+'    ·    '+(o.voided?t('已撤題','Withdrawn'):o.full+' / '+o.graded)+'    ·    '+o.flags))])
  for(const [k,o] of d.items.entries())if(o.decision){
   const old=form.items[k].key
   await block([gap(8),cap(t('教師覆核','Review')+'   ·   Q'+(k+1),(old.length?label(old)+'  →  ':'')+(o.voided?t('已撤題','Withdrawn'):label(o.key))),...paragraph(o.decision.reason)])
  }
  await block([gap(16),...paragraph(t('我的修訂及理由','My revision and reason'),{ink:color,bold:700}),gap(24),rule,gap(19),rule])
 }else{
  if(correction){
   await title(form.title,[form.subject,t('作答代號 ','Student ')+form.code,form.total?t('得分 ','Score ')+form.earned+' / '+form.total:t('全卷不計分','Unscored')].join('    /    '))
   if(form.advice.trim())await block([cap(t('給你的建議','A suggestion for you')),...paragraph(form.advice),gap(9)])
  }else if(bank){
   await title(form.title,form.items.length+t(' 題　·　包括未選入試卷的題目。',' items  ·  Includes unselected questions.'))
  }else await title(form.title,[form.subject,t('出題 ','Author ')+form.author,form.minutes+t(' 分鐘',' min'),form.items.length+t(' 題',form.items.length===1?' item':' items'),t('滿分 ','Total ')+points(form)].join('    /    '))
  if(!correction&&kind!=='key')await block([...paragraph(t('作答代號   ','Student code   ')+(kind==='quiz'?'________________':value.reply.code)+'         '+t('日期   ____________          得分   ______','Date   ____________        Score   ______'),{bold:620}),gap(10)])
  if(form.context.trim())await block([...paragraph(form.context,{size:11.5,ink:slate}),gap(9)])
  if(form.figure){
   const fig=await loadFigure(form.figure)
   const f=Math.min((right-left-18)/fig.naturalWidth,206/fig.naturalHeight,1)
   const w=fig.naturalWidth*f,h=fig.naturalHeight*f
   await block([{h:h+12,paint:Y=>ctx.drawImage(fig,(pageW-w)/2,Y+4,w,h)},...paragraph(form.figure.caption,{size:10.5,ink:slate}),gap(9)])
  }
  for(const [i,q] of form.items.entries()){
   const marks=correction?(q.status==='withdrawn'?t('撤題，不計分','Withdrawn · unscored'):q.score+' / '+q.points):q.points+t(' 分',' pt'+(q.points===1?'':'s'))
   const by=bank?'    /    '+q.alias+'    #'+q.n+'    ·    '+(q.position?t('卷內 ','Selected ')+q.position:t('未選','Not selected')):''
   const g=[cap('Q'+(i+1)+'   ·   '+types(en)[q.type]+by,marks),...paragraph(q.stem,{bold:650}),gap(2)]
   const answer=correction?q.response:kind==='answer'?value.reply.answers[i]:null
   if(q.options.length){
    font(11,480)
    const cols=q.options.every(s=>!s.includes('\n')&&ctx.measureText(s).width<218)
    const pick=j=>kind==='key'?q.key.includes(j):!!answer&&answer.includes(j)
    const op=(j,x,Y)=>{
     const yes=pick(j)
     ctx.strokeStyle=yes?responseInk:slate;ctx.lineWidth=1;ctx.strokeRect(x,Y+2,9,9)
     if(yes)rect(x+1.8,Y+3.8,5.4,5.4,responseInk)
     draw(letter(j),x+15,Y,10.5,yes?responseInk:navy,700)
    }
    for(let j=0;j<q.options.length;j+=cols?2:1){
     if(cols)g.push({h:18,paint:Y=>{for(let u=0;u<2&&u+j<q.options.length;u++){const x=left+4+u*258;op(j+u,x,Y);draw(q.options[j+u],x+31,Y,11,navy,480)}}})
     else{
      const l=paragraph(q.options[j],{size:11,indent:35,bold:480}),f=l[0].paint
      l[0].paint=Y=>{op(j,left+4,Y);f(Y)}
      g.push(...l)
     }
    }
   }else if(kind==='quiz'){
    for(let j=0;j<Math.min(6,Math.max(3,q.points));j++)g.push(gap(14),rule)
   }else if(kind==='answer'||correction){
    const prefix=correction?t('我的作答　','My answer   '):''
    g.push(...paragraph(prefix+answer,{ink:responseInk,bold:560,indent:5}))
   }
   if(correction){
    if(q.options.length)g.push(...paragraph(t('我的選擇　','My choice   ')+label(answer),{ink:responseInk,bold:660,size:10.5}))
    if(q.status==='marked'){
     const prompt=q.score===q.points?t('能支持我答案的證據','Evidence for my answer'):t('我的訂正和理由','My correction and reasoning')
     const single=form.items.length===1&&q.type==='short'
     const space=single?Math.min(6,Math.max(4,q.points)):q.score===q.points?1:2
     g.push(gap(4),...paragraph(prompt,{ink:slate,bold:660,size:10}))
     for(let n=0;n<space;n++)g.push(gap(single?20:n?12:15),rule)
    }
   }
   if(kind==='key'){
    const key=q.type==='short'?t('給分準則','Mark guide'):t('答案 ','Key ')+label(q.key)
    g.push(gap(2),...paragraph([key,q.topic.trim()].filter(Boolean).join('    ·    '),{size:10.5,bold:730,ink:color}))
    if(q.reason.trim())g.push(...paragraph(q.reason.trim(),{size:10.8,ink:slate}))
   }
   g.push(gap(9))
   await block(g)
  }
  if(kind==='answer')await block([cap(t('給出題者的意見','Feedback for the writer'),value.reply.flag?'Q'+value.reply.flag:''),...paragraph(value.reply.note||'—')])
 }
 await flush()
 return imagePDF(completed,'',content)
 }finally{c.width=c.height=1}
}
