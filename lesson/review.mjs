import {detail,overview,label,letter,reportCSV,decisionOK,strip,start,recordPaper,maxTotal,returnSheet,focusNote} from './profile.mjs'
import {previewFigure} from './figure.mjs'
import {digits} from './design.mjs'
import {scale} from './examples.mjs'
import {types} from './folio.mjs'
const pct=n=>n===null?'—':n+'%'
export function reviewDesk(c,ui){
 const {b,art,icon,e,t,on,off,en,area,set,render,show,close,download,dialog,say}=c
 const {panel,title,pdf,privateNotice,texts,answerForm,progress,toggle,checkReply,focus,peer}=ui
 let demo=false,pick=-1,k=0,part='papers',sheet='design'
 const active=s=>demo?s.demo:s.library
 const real=()=>{demo=false;pick=-1;part='papers';k=0;sheet='design'}
 const count=(a,v,h)=>`<div><span>${a}</span><b>${v}</b><small>${h}</small></div>`
 const idle=()=>`<div class="px-empty">
  <div class="px-welcome">
   <div><span class="px-kicker">DD365　/　014</span>
   <h1>${t('一道難題，還是一道好題？','A hard item or a good one?')}</h1>
   <p>${t('分開看看出題者的設計和同學的作答。先用兩份範例和十二份模擬答卷試評。','Compare the quality of a question with how well peers answered. Try two papers and twelve sample responses.')}</p>
   ${b('demo',art('play',t('開啟示例班','Open sample class')),'px-coverbtn','demo')}</div>
   <div class="px-paper-art" aria-hidden="true"><div><b>Q1</b><i></i><i></i><i></i><i></i><strong>?</strong></div></div>
  </div>
  ${panel(`<h2>${t('怎樣收卷？','How do I collect papers?')}</h2>
  ${[t('每名出題者交一份教師評卷本（TEACHER-KEY）。','Each writer submits their TEACHER-KEY.'),
    t('收取答卷（ANSWER），每名同學使用固定代號。','Collect each ANSWER. Use a consistent code per pupil.'),
    t('選取所有原始 PDF。系統按試卷版本配對，也可稍後補交。','Choose all original PDFs. They are matched by version. You can add more later.')].map((a,i)=>`<div class="row nowrap"><b class="px-qno">${i+1}</b><p>${a}</p></div>`).join('')}
   ${b('import',art('open',t('選取多份原始 PDF','Select original PDFs')),'light full')}
   ${privateNotice()}`)}</div>`
 function header(m,list){
  return `<div class="px-hud"><div class="row">
   <h1>${demo?t('示例班 · 模擬資料','Sample class'):t('我的班級','Class overview')}</h1>
   <div class="row tight push">${b('demo',demo?t('返回我的班級','Return to my class'):t('試評示例班','Try sample class'),'px-coverbtn',demo?'real':'demo')}
   ${b('report',art('save',t('匯出','Export')),'px-coverbtn')}</div></div>
   <div class="px-figures">
    ${count(t('已收試卷','Papers'),list.length,t('獨立版本','Distinct versions'))}
    ${count(t('答卷總數','Responses'),m.total,t(m.students.length+' 個作答代號',m.students.length+(m.students.length===1?' code':' codes')))}
    ${count(t('平均出題質素','Mean design'),m.quality===null?'—':m.quality+'/12',t('已評 '+m.marked+' 份',m.marked+' rated'))}
    ${count(t('答卷平均得分','Mean score'),pct(m.average),t(m.graded+' 份已評 · '+m.pending+' 份待評'+(m.voided?' · '+m.voided+' 份不計分':''),m.graded+' graded · '+m.pending+' pending'+(m.voided?' · '+m.voided+' unscored':'')))}
   </div>
   <p>${demo?t('示例中的修改會獨立儲存，匯入的真實資料只會出現在「我的班級」。','Sample edits stay separate. Imports always go to your own class.'):
    t('只計已完成評閱的答卷，每份答卷等權。不同試卷難度各異，請勿用作排名。','Each fully graded response counts equally. Avoid ranking across different papers.')}</p></div>`
 }
 const meter=(n,other='')=>`<div class="px-meter ${other}"><i style="width:${Math.min(100,Math.max(0,n||0))}%"></i></div>`
 const tabs=(options,selection,id)=>`<div class="seg">${options.map(([idV,name])=>b(id,name,'',idV,on(idV===selection))).join('')}</div>`
 function macro(m,list){
  const version=(i,field)=>list.some(({paper},j)=>j!==i&&paper[field].trim()===list[i].paper[field].trim())?' · '+e(list[i].paper.id):''
  const rows=list.map(({paper:p,attempts},i)=>{
   const d=m.details[i]
   return b('paper',`<b class="px-paperid">${e(p.author)}</b>
    <span class="px-papername"><b>${e(p.title)}</b><small>${p.id} · ${e(p.subject)} · ${p.items.length} ${t('題',p.items.length===1?'item':'items')}${d.items.some(q=>q.decision)?t(' · 已覆核',' · Moderated'):''}</small>${list[i].draft?`<strong class="px-draft">${t('有紙本草稿','Paper draft saved here')}</strong>`:''}</span>
    <span><small>${t('出題質素','Design')}</small><b>${d.quality===null?t('待評','Rate'):d.quality+'/12'}</b></span>
    <span><small>${t('已評／收到','Graded / total')}</small><b>${d.total?d.complete+' / '+attempts.length:t('不計分','Unscored')}</b></span>
    <span><small>${t('答卷平均','Mean')}</small><b>${pct(d.average)}</b></span>${icon('next')}`,'px-pick',i)
  }).join('')
  const tab=tabs([['papers',t('試卷','Papers')],['students',t('同學','Students')],['topics',t('重點','Focus')]],part,'section')
  const no=`<p class="sub">${t('匯入原始答卷後即可比較。','Import original responses to compare.')}</p>`
  const byStudent=part==='students'&&m.contributors.length?`<p class="sub">${t('出題和作答採用相同代號時，兩項紀錄並列。平均只計已完成評閱的答卷。沒有名單，未交人數未知。','Matching codes show both roles. Only graded responses count towards the mean. With no roster, absences are unknown.')}</p>${m.contributors.map(s=>`<div class="px-student">
    <div class="row"><b class="px-paperid">${e(s.code)}</b><span class="sub">${s.marks.length} ${t('已評','graded')} · ${s.pending} ${t('待評','pending')} ${s.voided?s.voided+t(' 不計分',' unscored'):''}</span><strong class="push">${pct(s.average)}</strong></div>
    ${s.designs.length?`<div class="row tight">${s.designs.map(i=>b('paper',t('出題 · ','Wrote · ')+e(list[i].paper.title)+version(i,'title')+' · '+(m.details[i].quality??'—')+'/12','light px-design-chip',i)).join('')}</div>`:''}
    <div class="row tight">${s.marks.map(o=>b('paper',t('作答 · ','Took · ')+e(list[o.i].paper.title)+version(o.i,'title')+' · '+o.score+'/'+o.total,'light',o.i)).join('')}</div></div>`).join('')}`:no
  const byTopic=part==='topics'&&m.total?`<p class="sub">${m.topics.length?t('同名重點合併。以已評題目的總得分除以總滿分。','Matching focus labels are pooled. Earned points divided by available points for graded items.'):t('暫無可比較的考核重點。','No focus groups to compare yet.')}</p>
   ${m.untagged?`<p class="sub">${focusNote(m.untagged,en())}</p>`:''}${m.topics.map(z=>`<div class="px-student"><div class="row"><b>${e(z.topic)}</b><small>${z.total?z.sum+' / '+z.total:'—'} · ${z.pending} ${t('待評','pending')}</small><strong class="push">${pct(z.pct)}</strong></div>${meter(z.pct)}</div>`).join('')}`:no
  const next=m.queue[0],unrated=m.details.findIndex(d=>d.quality===null)
  const todo=next||unrated>=0?`<div class="px-todo"><b>${t('待評項目','To mark')}</b>
   ${next?b('pending',t('短答 '+m.unmarked+' 則','Short answers · '+m.unmarked)+'　'+icon('next'),'light'):''}
   ${unrated>=0?b('rate-next',t('出題質素 '+(list.length-m.marked)+' 份','Paper designs · '+(list.length-m.marked))+'　'+icon('next'),'',unrated):''}</div>`:''
  return `${todo}<div class="px-cols">${panel(`<div class="row"><h2>${t('按甚麼看？','Compare by')}</h2>${tab}</div>
    ${part==='papers'?`<p class="sub">${demo?t('按試卷評分、查閱選項分布及同學的回饋。','Open a paper to grade, inspect choices and read feedback.'):t('按試卷評分或輸入紙本答卷。核對版本後才加入本班。','Open the matching version to grade or enter a paper response.')}</p>${rows}`:part==='students'?byStudent:byTopic}`,'px-overview')}
   <aside class="flow">${panel(`<h2>${t('先討論哪一題？','Discuss first')}</h2>
     <p class="sub">${t('先看要求澄清較多的題目，再看得分率。這只是討論次序。','Ordered by requests for clarification, then by lower marks. Use these to start a conversation.')}</p>
     ${m.focus.slice(0,5).map(f=>b('focus',`<span><b>${e(list[f.i].paper.author)} · Q${f.k+1}　${e(list[f.i].paper.items[f.k].topic.trim()||types(en())[list[f.i].paper.items[f.k].type])}${version(f.i,'author')}</b>
      <small>${f.flags} ${t('人要求澄清',f.flags===1?'flag':'flags')}　　 ${pct(f.pct)} ${t('得分率','mean')}</small></span>${icon('next')}`,'px-focus',f.i+'-'+f.k)).join('')||no}`)}
     ${b('$save',art('save',t('儲存私人工作區','Save private workspace')),'full')}${privateNotice()}</aside>
  </div>`
 }
 function rubric(x,d){
  return panel(`${title(t('評閱出題質素','Rate the paper'),`<span class="chip">${d.quality===null?t('尚餘 '+x.rubric.filter(i=>i<0).length+' 項',x.rubric.filter(i=>i<0).length+' left'):d.quality+' / 12'}</span>`)}
  <p class="sub">${t('按題目、正解及短答準則評閱，選填欄留空不扣分。四項各佔 3 分，與答卷分開計算。再按已選分數可取消。','Check the questions, keys and short-answer guides. Do not deduct marks for blank optional fields. Rate each area out of 3 separately from attainment. Click a score again to clear it.')}</p>
  ${scale(en()).map(([name,meaning,...labels],i)=>`<div class="px-rubric">
    <div><h3>${name}</h3><p class="sub">${meaning}</p></div>
    <div role="group" aria-label="${name}">${labels.map((text,j)=>b('rate',`<b>${j}</b><span>${text}</span>`,'px-rating',i+'-'+j,on(x.rubric[i]===j))).join('')}</div>
   </div>`).join('')}
   ${peer.read(x.attempts)}
   ${texts('comment',t('給出題者的評語','Feedback for the author'),x.comment,500,t('指出一個優點，再建議一個可以重寫的地方。','Identify one strength and propose a revision.'),3)}
   ${b('feedback',art('save',t('下載出題回饋 PDF','Export author feedback PDF')),'primary full')}
   <p class="sub">${t('回饋只列試卷評分和各題合計，不包含作答代號或個別答卷。','Feedback includes ratings and item totals. It excludes individual student codes and answers.')}</p>`,'px-rubricpanel')
 }
 function questionPicker(x,d){
  const p=x.paper,q=p.items[k],n=d.items[k]
  const nav=`<div class="px-index">${p.items.map((item,j)=>b('item',digits(j+1)+(d.items[j].voided?' ×':d.items[j].decision?' ✓':d.items[j].graded<x.attempts.length?' *':''),'px-tab',j,on(j===k))).join('')}</div>`
  return panel(`<h2>${t('核對評卷本','Check the key')}</h2>${nav}
   ${p.context||p.figure?`<details class="px-context"><summary>${t('共用資料','Passage')}</summary><p class="break">${e(p.context)}</p>${previewFigure(p.figure,e,t)}</details>`:''}
   <div class="row"><strong class="px-qno">${digits(k+1)}</strong><b>${e(q.topic.trim()||types(en())[q.type])}</b><span class="sub">${q.topic.trim()?types(en())[q.type]+' · ':''}${q.points} ${t('分','pt')}</span></div>
   <h3 class="break">${e(q.stem)}</h3>
   ${q.options.map((v,i)=>`<div class="row nowrap"><b class="px-qno ${n.key?.includes(i)?'px-correct':''}">${letter(i)}</b><span class="break">${e(v)}</span>${n.key?.includes(i)?`<b class="push">${n.decision?t('教師','Teacher'):t('原答','Key')}</b>`:''}</div>`).join('')}
   <div class="px-hint"><b>${q.type==='short'?t('出題者的給分準則','Author’s marking guide'):t('出題者的正解 ','Original key ')+label(q.key)}</b>${q.reason.trim()?`<p class="break">${e(q.reason.trim())}</p>`:''}</div>
   ${n.decision?`<div class="px-notice"><b>${n.voided?t('教師已撤題，不計入總分','Withdrawn by teacher · unscored'):t('教師更正答案','Teacher correction')+' · '+label(n.key)}</b><p class="break">${e(n.decision.reason)}</p></div>`:''}
   ${b('moderate',t('教師覆核','Review scoring'),'flat')}
   ${!n.voided&&n.graded<x.attempts.length?b('sheet',t('* 仍有短答待評','* Mark short answers'),'light','answers'):''}`,'px-keypanel')
 }
 function answers(x,d){
  const o=d.items[k],q=x.paper.items[k],all=x.attempts.length
  if(!all)return panel(`<h2>${t('等候答卷','No responses yet')}</h2><p>${t('此版本的評卷本已收妥。隨時可以加入答卷。','The key is ready. Add matching responses at any time.')}</p>${b('import',art('open',t('收取答卷','Import responses')),'light')}`)
  return panel(`<div class="row"><h2>Q${k+1} · ${q.type==='short'?t('評閱短答','Mark short answers'):t('選項分布','Choice counts')}</h2><strong class="push">${o.voided?t('撤題','Withdrawn'):o.full+' / '+o.graded+' '+t('全對','full marks')}</strong></div>
  <p class="sub">${t('得分率 ','Mean ')}${pct(o.pct)} · ${o.voided?0:all-o.graded} ${t('待評','pending')} · ${o.flags} ${t('人要求澄清',o.flags===1?'flag':'flags')}${q.type==='many'?t('。每人可選多項，全部正確才得分。',' · Multiple selections. Exact match only.'):''}</p>
  ${o.hist.map((n,j)=>`<div class="row nowrap px-hist"><b>${letter(j)}</b>${meter(100*n/all,o.key?.includes(j)?'correct':'')}<span>${n} / ${all}</span></div>`).join('')}
  <hr>
  ${title(t('逐份核對','Responses'),b('returns',art('file',t('個人訂正卷','Correction sheet')),'light'))}
  ${x.attempts.map(({reply:r},i)=>`<div class="px-student">
   <div class="row"><strong>${e(r.code)}</strong>
   ${o.voided?`<b class="chip">${q.type==='short'?'':label(r.answers[k])+' · '}${t('不計分','Unscored')}</b>`:q.type==='short'?`<label class="row push"><span>${t('給分','Mark')}</span><select data-score="${i}" aria-label="${e(r.code)} · Q${k+1} ${t('給分','Mark')}">${Array.from({length:q.points+2},(_,j)=>`<option ${x.attempts[i].scores[k]===j-1?'selected':''} value="${j-1}">${j===0?t('待評','Pending'):(j-1)+' / '+q.points}</option>`).join('')}</select></label>`:`<b class="chip">${label(r.answers[k])}　·　${d.scores[i][k]} / ${q.points}</b>`}
   <small class="sub push">${t('全卷 ','Total ')}${!d.total?t('不計分','Unscored'):d.totals[i]===null?t('待評','pending'):d.totals[i]+' / '+d.total}</small>
   ${b('remove-attempt',icon('trash'),'ico danger',i,'aria-label="'+t('移除答卷 ','Remove response ')+e(r.code)+'"')}</div>
   ${q.type==='short'?`<p class="break">${e(r.answers[k])}</p>`:''}
   ${r.flag===k+1||(!r.flag&&r.note&&k===0)?`<p class="px-hint break"><b>${r.flag?t('同學提問　','Flag　'):t('全卷意見　','General feedback　')}</b>${e(r.note||'—')}</p>`:''}</div>`).join('')}
   ${d.pending?b('pending-here',art('next',t('前往本卷未評短答','Go to an unmarked answer')),'light full'):''}`,'px-marks')
 }
 function corrections(x){
  const d=detail(x)
  show(t('個人訂正卷','Correction sheet'),`<div class="flow">
   <label class="px-field"><span>${t('選擇一個作答代號','Choose a student code')}</span>
    <select data-select="recipient"><option value="-1">${t('請選擇代號','Select a code')}</option>
     ${x.attempts.map((a,i)=>`<option value="${i}" data-code="${e(a.reply.code)}">${e(a.reply.code)} · ${!d.total?t('不計分','Unscored'):d.totals[i]===null?t('待評','Pending'):t('已評','Marked')}</option>`).join('')}
    </select></label>
   <div id="px-slip" class="flow"></div></div>`,{focus:'[data-select=recipient]'})
 }
 function previewCorrection(x,i){
  const body=dialog.querySelector('#px-slip')
  if(!x?.attempts[i]){body.replaceChildren();return}
  const r=returnSheet(x,i)
  const total=!r.total?t('不計分','Unscored'):r.pending?t('尚有 '+r.pending+' 題待評',r.pending+' pending'):r.earned+' / '+r.total
  body.innerHTML=`<div class="px-receipt">
   <div class="row"><h3 class="stretch">${e(r.code)}</h3><strong>${total}</strong></div>
   ${r.pending?b('mark-missing',art('next',t('前往待評題目','Go to an unmarked item')),'light full',i):''}
   <p class="break">${e(r.title)} · ${r.id}</p>
   ${r.items.map((q,k)=>`<div class="px-reply-row">
    <div class="row"><b>Q${k+1}</b><b class="push">${q.status==='withdrawn'?t('撤題，不計分','Withdrawn'):q.status==='pending'?t('待評','Pending'):q.score+' / '+q.points}</b></div>
    <p class="break">${e(q.stem)}</p>
    <p class="break">${t('作答　','Response   ')}${e(q.type==='short'?q.response:q.response.map(j=>letter(j)+' · '+q.options[j]).join(' / '))}</p>
   </div>`).join('')}</div>
   ${texts('advice',t('只給這位同學的建議（可選）','Advice for this student only (optional)'),r.advice,240,t('建議下一步，請勿寫上答案或其他人的資料。','Suggest a next step. Omit the key and other people’s details.'),3,'data-idx="'+i+'"')}
   <p class="sub">${r.pending?t('完成這份答卷的評分後才可下載。','Finish marking this response before downloading.'):t('核對代號和評分後，只把訂正卷交給這位同學。更改評分後請重新下載。','Check the code and marks. Give the PDF only to this student. Download again if marks change.')}</p>
   ${b('correction-pdf',art('save',t('下載訂正卷 PDF','Download correction PDF')),'primary full',i,off(r.pending>0))}
   <p role="status" data-px-note></p>`
 }
 const fresh=x=>x.draft||start(strip(x.paper)).reply
 function capture(x){
  const form=strip(x.paper),reply=fresh(x)
  return `<div class="flow"><div class="row">
    ${b('sheet',art('back',t('返回評閱','Back to marking')),'','answers')}
    ${b('$save',art('save',t('儲存私人工作區','Save workspace')),'light push')}
   </div><div class="px-collect">
    <h2>${t('輸入紙本答卷','Enter a paper response')}</h2>
    <p>${t('請核對紙本右上角或頁底的版本號','Match the version printed at the top right or foot of the sheet')} <b>${form.id}</b></p>
    <p>${t('按原卷輸入所有答案。未加入本班前只屬草稿，儲存工作區即可稍後續做。','Copy all answers as written. Drafts stay outside the totals. Save the workspace to resume later.')}</p>
   </div><div class="px-cols"><div>${answerForm(form,reply,false,true)}</div>
    <aside class="px-aside">${panel(`<div class="flow px-entry-progress">${progress({form,reply},true)}</div>
     ${b('record',art('check',t('核對後加入本班','Record this response')),'primary full large')}
     ${b('discard',t('清除此份草稿','Clear this draft'),'flat danger')}`)}</aside>
   </div></div>`
 }
 function one(x){
  if(sheet==='capture'&&!demo)return capture(x)
  const d=detail(x)
  if(k>=x.paper.items.length)k=0
  return `<div class="flow"><div class="px-paperhead">
   <div class="row">${b('back',art('back',demo?t('示例班','Samples'):t('全班','Class')),'flat')}
   <span>${demo?t('示例 · ','Sample · '):''}${e(x.paper.author)} / ${x.paper.id}</span>
   <div class="push">${tabs([['design',t('出題評分','Rate design')],['answers',t('檢視答卷','Mark responses')+(d.pending?' ('+d.pending+')':'')]],sheet,'sheet')}</div></div>
   <div class="row"><h1 class="break stretch">${e(x.paper.title)}</h1>
    ${!demo?b('capture',art('pen',x.draft?t('繼續輸入紙本答卷','Resume paper entry'):t('輸入紙本答卷','Enter paper response')),'light'):''}
   </div></div>
   <div class="px-reader">${questionPicker(x,d)}${sheet==='design'?rubric(x,d):answers(x,d)}</div>
   <div class="row">${b('$save',art('save',t('儲存私人工作區','Save workspace')),'light')}
   ${!demo?b('drop',art('trash',t('移除這份試卷及答卷','Remove paper and attempts')),'danger flat push'):''}</div>
  </div>`
 }
 const html=s=>{
  const list=active(s)
  if(!list[pick])pick=-1
  if(!list.length)return idle()
  if(pick!==-1)return one(list[pick])
  const m=overview(list)
  return `<div class="flow">${header(m,list)}${macro(m,list)}</div>`
 }
 const input=(s,key,v,el)=>{
  const x=active(s)[pick]
  if(sheet==='capture'&&x&&!demo){
   const draft=fresh(x)
   if(key==='response')draft.answers[+el.dataset.idx]=v
   else if(key==='code')draft.code=v
   else if(key==='feedback')draft.note=v
   else return
   x.draft=draft
   if(set(s,false))area.querySelector('.px-entry-progress').innerHTML=progress({form:x.paper,reply:draft},true)
   return
  }
  if(key==='advice'&&x&&dialog.contains(el)){
   const a=x.attempts[+el.dataset.idx],previous=a.advice||''
   if(v)a.advice=v
   else delete a.advice
   if(!set(s,false))el.value=previous
   const note=dialog.querySelector('[data-px-note]')
   if(note)note.textContent=''
   return
  }
  if(key==='comment'&&active(s)[pick]){active(s)[pick].comment=v;set(s,false)}
 }
 const change=(s,el)=>{
  if(el.dataset.select==='recipient'&&dialog.contains(el))return previewCorrection(active(s)[pick],+el.value)
  if(sheet==='capture'&&el.dataset.select==='flag'&&!demo){
   const x=active(s)[pick]
   x.draft=fresh(x);x.draft.flag=+el.value;set(s,false);return
  }
  if(el.dataset.score===undefined)return
  const x=active(s)[pick],i=+el.dataset.score
  x.attempts[i].scores[k]=+el.value;set(s)
  area.querySelector('[data-score="'+i+'"]')?.focus({preventScroll:true})
 }
 function moderate(x){
  const q=x.paper.items[k],now=x.decisions?.find(d=>d.k===k)
  const draft=now?.key||q.key
  const check=q.type==='many'?'checkbox':'radio'
  show(t('覆核第 '+(k+1)+' 題','Review item '+(k+1)),`<div class="flow">
   <strong class="break">${e(q.stem)}</strong>
   <p class="sub">${q.type==='short'?t('短答由教師逐份評分。如題目有歧義，可撤題。','Short answers are marked individually. Withdraw an ambiguous item.'):
    t('原答案為 '+label(q.key)+'。請選擇修正答案，或撤題。','Original key '+label(q.key)+'. Select the corrected key or withdraw the item.')}</p>
   ${q.options.map((v,n)=>`<label class="px-review-choice"><input type="${check}" name="key" data-vote value="${n}" ${draft.includes(n)?'checked':''}><b>${letter(n)}</b><span class="break">${e(v)}</span></label>`).join('')}
   <label class="px-review-choice"><input type="checkbox" id="px-omit" ${now?.key===null||q.type==='short'?'checked':''} ${q.type==='short'?'disabled':''}><b>${t('撤題，從分數及滿分一併扣除','Withdraw from earned and available marks')}</b></label>
   <label class="px-field"><span>${t('覆核原因（會列入出題回饋，勿填個人資料）','Reason shared with the author. No personal details.')}</span>
   <textarea id="px-reason" rows="3" maxlength="220">${e(now?.reason||'')}</textarea></label>
   <div class="px-hint" data-effect aria-live="polite"></div>
   <p class="sub">${t('只影響此版本的現有及日後答卷，保留原評卷本、同學作答與出題評分。','Applies to all current and future responses for this version. The original key, responses and design rating stay intact.')}</p>
   <div class="row">${now?b('revert-mark',t('依原卷評分','Use original'),'light'):''}${b('moderate-apply',t('套用至此版本','Apply to this version'),'primary push')}</div></div>`)
  const msg=dialog.querySelector('[data-effect]'),reason=dialog.querySelector('#px-reason'),omit=dialog.querySelector('#px-omit')
  const options=[...dialog.querySelectorAll('[data-vote]')]
  const button=dialog.querySelector('[data-a=moderate-apply]')
  const calc=()=>{
   const key=omit.checked?null:options.filter(node=>node.checked).map(node=>+node.value)
   for(const item of options)item.disabled=omit.checked
   const d={k,key,reason:reason.value.trim()},ok=decisionOK({...d,reason:'-'},x.paper)
   button.disabled=!ok||!d.reason
   if(!ok){
    msg.textContent=q.type==='many'?t('請選不同於原答案的組合，最少選兩項，並保留一項錯項。','Choose a different set with at least two correct options and one distractor.'):t('請選擇與原答案不同的選項。','Select a different option.')
    return
   }
   const after=detail({...x,decisions:[...(x.decisions||[]).filter(z=>z.k!==k),d]}),old=detail(x)
   const changes=old.scores.filter((v,j)=>v[k]!==after.scores[j][k]).length
   msg.textContent=t('試算 · 滿分 '+old.total+' → '+after.total+'。本題有 '+changes+' 份得分紀錄會改變。','Preview · total '+old.total+' → '+after.total+'. Item scores changed on '+changes+' response(s).')+(after.total?'':t(' 全卷不計分。',' This paper will be unscored.'))+(d.reason?'':t(' 請填寫原因。',' Add a reason.'))
  }
  for(const el of [...options,omit,reason])el.addEventListener('input',calc)
  calc()
 }
 const action=(s,op,v)=>{
  const list=active(s),x=list[pick]
  if(op==='demo'){real();demo=v==='demo';render();return}
  if(op==='back'){pick=-1;render();return}
  if(op==='section'){part=v;render();return}
  if(op==='pending'||op==='pending-here'){
   const row=overview(list).queue.find(entry=>op==='pending'||entry.i===pick)
   if(!row)return
   pick=row.i;k=row.k;sheet='answers';render()
   const target=area.querySelector('.px-marks [data-score] option[value="-1"]:checked')?.parentElement
   if(target){target.closest('.px-student').scrollIntoView({block:'center'});target.focus({preventScroll:true})}
   return
  }
  if(op==='returns'&&x?.attempts.length)return corrections(x)
  if(op==='correction-pdf'||op==='mark-missing'){
   const selected=dialog.querySelector('[data-select=recipient]')
   if(!x?.attempts[+v]||selected?.value!==v)return
   const r=returnSheet(x,+v)
   if(op==='correction-pdf')return r.pending?undefined:pdf('correction',r,demo)
   if(r.pending){
    k=r.items.findIndex(q=>q.status==='pending')
    close();sheet='answers';render();focus('[data-score="'+v+'"]')
   }
   return
  }
  if(op==='report'){
   show(t('匯出班級結果','Export class results'),`<div class="flow"><p>${demo?t('只會匯出示例班。','Sample data only.'):t('只供教師使用。當中包括代號及評分，請妥善保管。','Teachers only. Keep class codes and marks private.')}</p>
    ${b('full',art('save',t('班級總覽 PDF','Class overview PDF')),'primary')}
    <p role="status" data-px-note></p>
    ${['papers','students','items'].map((k,i)=>b('csv',art('table',[t('出題評分','Author ratings'),t('作答代號及成績','Student performance'),t('逐題得分及選項分布','Item analysis')][i]+' · CSV'),'',k)).join('')}
    ${privateNotice()}</div>`);return
  }
  if(op==='csv'){
   download('014-'+(demo?'SAMPLE-':'')+v+'.csv',reportCSV(list,en(),v),'text/csv;charset=utf-8')
   dialog.querySelector('[data-px-note]').textContent=t('請核對下載項目。','Check your downloads.');return
  }
  if(op==='full')return pdf('report',list,demo)
  if(op==='paper'||op==='focus'||op==='rate-next'){
   const parts=v.split('-');pick=+parts[0];k=+(parts[1]||0);sheet=op==='focus'?'answers':'design'
   render();area.querySelector('.px-paperhead')?.scrollIntoView({block:'start'});return
  }
  if(op==='item'){k=+v;render();return}
  if(op==='sheet'){sheet=v;render();if(window.innerWidth<=900)area.querySelector('.px-marks,.px-rubricpanel')?.scrollIntoView({block:'start'});return}
  if(op==='feedback')return pdf('feedback',x,demo)
  if(!x)return
  if(op==='capture'&&!demo){sheet='capture';render();area.querySelector('.px-collect').scrollIntoView({block:'start'});focus('[data-text=code]',false);return}
  if(sheet==='capture'&&!demo){
   if(op==='discard'){
    if(x.draft&&!confirm(t('清除這份未加入本班的答卷草稿嗎？','Clear this unrecorded paper draft?')))return
    delete x.draft;set(s);focus('[data-text=code]');return
   }
   const r=fresh(x)
   if(op==='answer'){
    const [i,j]=v.split('-').map(Number)
    r.answers[i]=toggle(r.answers[i],j,x.paper.items[i].type==='many')
    x.draft=r;set(s);return
   }
   if(op!=='record'||!checkReply({form:x.paper,reply:r}))return
   const result=recordPaper(x)
   if(result==='duplicate'){say(t('此代號已交卷，原有答卷已保留。','This code already submitted. The earlier response is unchanged.'));focus('[data-text=code]');return}
   if(result!=='ok'||list.reduce((n,z)=>n+z.attempts.length,0)>maxTotal){say(t('答卷未加入，請檢查內容和班級容量。','Not recorded. Check the response and class capacity.'));return}
   if(!set(s,false))return
   sheet='answers';k=Math.max(0,x.paper.items.findIndex((q,j)=>q.type==='short'&&!detail(x).items[j].voided))
   render();area.querySelector('.px-paperhead').scrollIntoView({block:'start'})
   say(t('已加入 '+r.code+' 的答卷，本卷共 '+x.attempts.length+' 份。',r.code+' recorded. Responses for this paper · '+x.attempts.length))
   return
  }
  if(op==='moderate'){moderate(x);return}
  if(op==='moderate-apply'||op==='revert-mark'){
   const decisions=(x.decisions||[]).filter(d=>d.k!==k)
   if(op==='moderate-apply'){
    const d={k,key:dialog.querySelector('#px-omit').checked?null:[...dialog.querySelectorAll('[data-vote]:checked')].map(a=>+a.value),reason:dialog.querySelector('#px-reason').value.trim()}
    if(!decisionOK(d,x.paper))return
    decisions.push(d)
   }
   if(decisions.length)x.decisions=decisions
   else delete x.decisions
   close();set(s);area.querySelector('[data-a=moderate]')?.focus({preventScroll:true});return
  }
  if(op==='remove-attempt'){
   if(confirm(t('移除 '+x.attempts[+v].reply.code+' 的這份答卷及評分嗎？','Remove this response and its marks?'))){x.attempts.splice(+v,1);set(s)};return
  }
  if(op==='drop'&&!demo){
   if(confirm(t('要移除這個版本及全部 '+x.attempts.length+' 份答卷嗎？','Remove this version and all '+x.attempts.length+' responses?'))){list.splice(pick,1);pick=-1;set(s)};return
  }
  if(op==='rate'){const [i,j]=v.split('-').map(Number);x.rubric[i]=x.rubric[i]===j?-1:j;set(s)}
 }
 const steps=()=>{
  const has=sel=>area.querySelector(sel)
  const inbox=['.px-top [data-a=import]',t('收取試卷和答卷','Import original PDFs'),t('選取評卷本和多份答卷，一次匯入。系統按版本配對。','Select the teacher key and responses together. The versions must match.')]
  if(has('.px-empty'))return [
   ['.px-welcome [data-a=demo]',t('先試評一班','Try a sample class'),t('開啟兩份試卷和十二份模擬答卷，練習評閱短答。示例與自己的班級分開。','Practise with two quizzes and twelve sample responses. The sample class stays separate.')],inbox]
  if(pick===-1)return [
   inbox,
   has('[data-a=pending]')?['[data-a=pending]',t('先批短答','Mark short answers'),t('前往待評題目。未評完的答卷不計入平均分。','Go to the next unmarked item. Pending responses stay out of the mean.')]:
    ['[data-a=section][data-v=papers]',t('核對試卷版本','Check the version'),t('按試卷名稱開啟。即使名稱相同，不同版本仍分開計分。','Open a paper by title. Versions are scored separately even when titles match.')],
   ['[data-a=section][data-v=topics]',t('找出學習難點','Look for a difficulty'),t('只合併已標示的重點。再讀同學提問，低分也可能源於題意不清。','Only labelled items are grouped. Read the flags too. Unclear wording can lower scores.')],
   ['[data-a=report]',t('保留班級結果','Keep class results'),t('總覽和試算表只供教師使用。要交還個人訂正卷，請在試卷內選「檢視答卷」。','Keep class exports private. Open Mark responses on a paper to return individual correction sheets.')]]
  if(sheet==='capture')return [
   ['[data-text=code]',t('核對版本和代號','Check the version and code'),t('確認紙本與評卷本版本相同，再輸入紙本上的代號。','Match the printed version to this key, then enter the code on the paper.')],
   ['.px-question [data-a=answer],.px-question [data-text=response]',t('逐題抄錄','Enter answers'),t('請如實抄錄，包括同學給出題者的建議。','Enter the response as written, including any suggestions.')],
   ['[data-a=record]',t('加入本班','Record the return'),t('請逐題核對後才加入。短答稍後另行評分。','Check each item. Mark short answers afterwards.')]]
  const check=['[data-a=item]',t('先讀題目','Read each item'),t('逐題核對題意和評分依據。若須更正答案或撤題，請選「教師覆核」。','Check the wording and key. Use Review scoring to amend a key or withdraw an item.')]
  if(sheet==='design')return [check,
   ['[data-a=rate]',t('獨立評題','Rate the design'),t('四項準則各佔 3 分。不要只憑同學的答對率評定出題質素。','Give up to 3 marks on each of four criteria. Success rates alone cannot judge a question.')],
   ['[data-text=comment]',t('給出題者的回饋','Coach the writer'),t('提出一個具體修訂，下載回饋給出題者。','Suggest a specific revision. Download the feedback for the writer.')],
   ['.px-paperhead [data-a=sheet][data-v=answers]',t('評閱同學作答','Mark responses'),t('再按題目查看每份作答，獨立給分。','Review each response and mark it separately.')]]
  if(!has('[data-a=returns]'))return [check,['.px-marks [data-a=import],[data-a=import]',...inbox.slice(1)]]
  return [check,
   has('[data-score]')?['[data-score]',t('給短答評分','Score short answers'),t('按準則逐份給分，零分和待評要分清楚。','Apply the guide to each response. Zero and pending have different meanings.')]:
    ['[data-a=moderate]',t('覆核評分','Check scoring'),t('更正答案或撤題前，先說明理由並核對受影響的答卷。','Before revising or withdrawing an item, explain why and check affected responses.')],
   ['[data-a=returns]',t('交還訂正卷','Return one sheet'),t('選擇代號，核對個人分數和建議。評完該份答卷才可下載。','Choose a code and check the marks and advice. Finish marking before downloading.')]]
 }
 return {html,input,change,action,steps,real}
}
