import plates from './plates.json' with {type:'json'}
import {previewFigure,importFigure} from './figure.mjs'
import {material,materialIDs} from './materials.mjs'
import {inquiryIDs,plan} from './inquiry.mjs'
import {liveClass} from './live.mjs'
import {composer} from './compose.mjs'
import {peerView,noteLimit} from './peer.mjs'
import {untouched,changeKind,turnItem,progressFor,targetField} from './draft.mjs'
import {printableQuiz} from './print.mjs'
import {inquiry,seeded,issues,uid,empty,codeOK,maxItems,kinds,question,sample,letter,points,read,packet,collect,start,filled,matches,strip,clues,rehearsal} from './profile.mjs'
import {readUpload} from './exchange.mjs'
import {folio,types} from './folio.mjs'
import {stillLife,digits,words} from './design.mjs'
import {reviewDesk} from './review.mjs'

export function studio(c){
 const {b,e,on,off,art,icon,t,en,tabs,get,set,idx,render,show,say,close,dialog,area,app,rev,still,download}=c
 let current=0,busy=false,seq=0,stage='write',last=0
 const printCopy=()=>{
  if(live.home())return ''
  if(live.active())return '<p>'+t('請使用課堂的試卷或個人成績表下載。','Download a class paper or your own report card.')+'</p>'
  if(idx()===2)return '<p>'+t('請用「匯出」下載教師總覽。班級資料不會直接列印。','Export the class overview to print. Class records are private.')+'</p>'
  const p=idx()===0?get().paper:get().form
  if(issues(p,idx()===0).length)return '<p>'+t('請先完成出卷檢查。','Complete the checklist before printing.')+'</p>'
  return printableQuiz(p,en())
 }
 window.addEventListener('beforeprint',()=>{
  const paper=document.getElementById('paper')
  if(paper&&!paper.childNodes.length&&!document.getElementById('dd365-print'))paper.innerHTML=printCopy()
 })
 const cue=p=>materialIDs.map(k=>material(k,en())).find(o=>o.context===p.context)?.challenge
 const panel=(html,cls='')=>`<section class="panel flow ${cls}">${html}</section>`
 const title=(a,z)=>`<div class="row"><h2 class="stretch">${a}</h2>${z||''}</div>`
 const num=(id,i,selected,checked,complete)=>b(id,`<span>${digits(i+1)}</span>${checked?icon('check',13):complete===false?'<sup>!</sup>':''}`,'px-tab',i,on(selected)+' aria-label="'+t('第 '+(i+1)+' 題','Question '+(i+1))+(checked?t(' 已答',' answered'):complete===false?t(' 待補',' incomplete'):'')+'"')
 const focus=(sel,scroll=true)=>{
  const el=area.querySelector(sel)
  if(el){if(scroll)el.scrollIntoView({block:'nearest',behavior:'instant'});el.focus({preventScroll:true})}
 }
 const locate=(i,aim='',step='write')=>{
  if(current>=0)last=current
  current=i;stage=step;render()
  const pane=area.querySelector('.pw-book')
  if(!pane)return
  if(pane.getBoundingClientRect().top<55||pane.getBoundingClientRect().top>innerHeight*.45)pane.scrollIntoView({block:'start',behavior:'instant'})
  const field=aim&&pane.querySelector(aim)
  if(field)field.focus({preventScroll:true})
  if(field)field.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 const texts=(k,label,v,n,placeholder='',rows=0,extras='')=>{
  const attrs=`maxlength="${n}" data-text="${k}" placeholder="${e(placeholder)}" ${extras}`
  return `<label class="px-field"><span>${label}</span>${rows?`<textarea ${attrs} rows="${rows}">${e(v)}</textarea>`:`<input type="text" ${attrs} value="${e(v)}">`}</label>`
 }
 const home=(p,editor)=>`<section class="px-cover"><div class="px-covertext">
  <div class="row tight"><strong class="px-kicker">${p.id.startsWith('EXAMPLE')?t('範例試卷','SAMPLE PAPER'):t('自編試卷','MY QUIZ')}</strong><span>${e(p.subject||t('科目','Subject'))}</span></div>
  <h1>${e(p.title||t('為試卷命名','Title your paper'))}</h1>
  <div class="row px-meta"><span>${icon('clock')}${p.minutes} ${t('分鐘','min')}</span><span>${p.items.length} ${t('題',p.items.length===1?'item':'items')}</span><span>${points(p)} ${t('分',points(p)===1?'pt':'pts')}</span><span>${t('出題','By')} ${e(p.author||'—')}</span></div>
  ${editor?b('cover',art('pen',t('編輯卷首與資料','Edit cover & passage')),'px-coverbtn')+(!p.id.startsWith('EXAMPLE')?'':`<small>${t('請換上自己的代號','Use your own code')}</small>`):''}
  </div>${stillLife()}</section>`
 const context=p=>p.context.trim()||p.figure?`<details class="px-context" open><summary>${icon('book',19)}${t('共用資料','Source material')}</summary><p class="break">${e(p.context)}</p>${previewFigure(p.figure,e,t)}</details>`:''
 const coverEdit=p=>panel(`<h1>${t('卷首與資料','Cover & passage')}</h1>
  ${texts('title',t('試卷名稱','Paper title'),p.title,72,t('例如：社區的變化','Changes in our neighbourhood'))}
  <div class="px-grid3">${texts('subject',t('科目','Subject'),p.subject,40,t('例如：常識','General Studies'))}${texts('author',t('出題代號','Author code'),p.author,12,'A01',0,'autocomplete="off" autocapitalize="characters"')}
  <label class="px-field"><span>${t('時間（分鐘）','Minutes')}</span><input type="number" min="1" max="180" value="${p.minutes}" data-number="minutes"></label></div>
  <p class="sub">${t('請用班內代號（1 至 12 個英文字母或數字）。所有欄位均不要填寫個人資料。','Use a class code (1–12 letters or digits). Keep all fields free of personal information.')}</p>
  <details class="px-context pw-context pw-shared"${p.context||p.figure?' open':''}><summary>${icon('book',17)}${t('加入共用資料或圖片（可選）','Add a passage or image (optional)')}</summary>
  ${texts('context',t('共用資料或短文','Shared passage'),p.context,750,t('把答題所需的資料寫在這裏。','Include the information needed to answer.'),4)}
  <div class="px-insert">
   ${previewFigure(p.figure,e,t)}
   ${p.figure?texts('caption',t('圖說','Image description'),p.figure.caption,128,t('讓同學知道圖中有甚麼。','Describe the figure for classmates.')):''}
   <div class="row"><input id="px-picture" type="file" accept="image/png,image/jpeg,image/webp" hidden>
   ${b('attach',art('plus',p.figure?t('換圖','Replace image'):t('加入一幅圖（可選）','Add a figure (optional)')),'light')}
   ${p.figure?b('remove-figure',t('移除','Remove'),'flat push'):''}</div>
   <p class="sub" role="status" id="px-fig-status">${t('可用自己的圖表、手繪或實驗圖。請勿放入答案、人像或個人資料。PNG、JPG 或 WebP，最多 12 MB。','Use your chart, drawing or experiment. Avoid answers, faces and personal information. PNG, JPG or WebP up to 12 MB.')}</p>
  </div></details>
  <div class="pw-cues">${clueNotice(p)}</div>`,'px-cover-edit')
 const clueNotice=p=>{
  const rows=clues(p)
  if(!rows.length)return ''
  const where=rows.map(i=>i<0?t('卷首','Cover'):'Q'+(i+1)).join(' · ')
  return `<p class="px-notice break"><b>${where}</b>　${t('題面可能寫出了答案或評分依據。請先核對同學會看見的文字。','Possible answer or marking guide in the public text. Check what students will see before sharing.')}</p>`
 }
 const live=liveClass(c,{showItem:(i,key)=>jumpTo(get().paper,i,key),resetItem:()=>{current=0;last=0;stage='write'}})
 const writer=composer(c,{coverEdit,texts,clueNotice,cue,live}),peer=peerView(c)
 const tryQuiz=()=>c.assigned?'':b('try-quiz',art('play',t('自行試答這份卷','Try this quiz')),'light full')
 function jumpTo(p,i,key){
  close()
  const q=p.items[i]
  locate(i,key?targetField(q,key):i<0?'[data-text=title]':'[data-text=stem]')
  if(key)feedback(words(t,key))
 }
 function feedback(message){
  const tip=area.querySelector('.pw-hint')
  if(!tip)return
  tip.classList.add('pw-attention')
  tip.textContent=message
 }
 function requireItem(p,mode){
  const status=progressFor(p,current)
  if((mode==='play'&&status.playable)||status.part==='done')return true
  const target=targetField(p.items[current],status.first)
  if(area.querySelector(target)){focus(target);feedback(words(t,status.first))}
  else jumpTo(p,current,status.first)
  return false
 }
 function playItem(p){
  if(!requireItem(p,'play'))return
  const q=strip(p).items[current]
  const help=t('只在這裏試做，關閉便會清除。','Try it here. Closing clears the trial.')
  const answer=q.type==='short'?`<label class="px-field"><span>${t('你的答案','Your answer')}</span><textarea rows="4" maxlength="500" id="pw-test-answer"></textarea></label>`:
   `<div class="px-q-options">${q.options.map((o,j)=>b('play-choice',`<strong>${letter(j)}</strong><span>${e(o)}</span>`,'px-choice',j,on(false))).join('')}</div>`
  show(t('試答這題','Try this item'),`<div class="flow"><p class="sub">${help}</p>
    ${context(p)}<div class="row"><b>${types(en())[q.type]}</b><span class="push">${q.points+t(' 分',' pt')}</span></div>
    <h2 class="break">${e(q.stem)}</h2>${answer}
    <p role="status" id="pw-result"></p>
    ${b('play-check',art('check',t('完成試答','Check my attempt')),'primary full')}
    ${b('$close',t('返回編題','Back to writing'),'flat')}</div>`)
 }
 function playAction(q,op,v){
  const options=[...dialog.querySelectorAll('[data-a=play-choice]')]
  const result=dialog.querySelector('#pw-result')
  if(op==='play-choice'){
   const pressed=options[+v].getAttribute('aria-pressed')==='true'
   if(q.type!=='many')for(const opt of options)opt.setAttribute('aria-pressed','false')
   options[+v].setAttribute('aria-pressed',String(!pressed||q.type!=='many'))
   result.textContent='';return
  }
  const chosen=options.flatMap((x,index)=>x.getAttribute('aria-pressed')==='true'?[index]:[])
  const short=q.type==='short'
  const empty=short?!dialog.querySelector('#pw-test-answer').value.trim():!chosen.length
  const keyed=q.type==='many'?q.key.length>=2&&q.key.length<q.options.length:q.key.length===1
  const matches=chosen.length===q.key.length&&chosen.every(n=>q.key.includes(n))
  result.textContent=empty?t('先試着作答。','Try answering first.'):
   short?t('試答完成。想一想，這個回答應得多少分？','Trial complete. How much credit would your answer earn?'):
   !keyed?t('試答完成。返回題目設定正解，便可核對。','Trial complete. Set a key to check your answer.'):
   matches?t('與你設定的答案相同。哪些錯項容易混淆？','Matches your key. Which option might mislead a classmate?'):
   t('與你設定的答案不同。再試一次，或核對題意。','This differs from your key. Try again or check the wording.')
  result.className=empty?'sub':!short&&keyed&&!matches?'px-notice':'px-hint'
 }
 function answerForm(p,r,preview=false,transcribe=false){
  const chosen=r?.answers
  return `<div class="flow">${home(p,false)}${context(p)}
  ${!preview?panel(`${texts('code',t('作答代號','Your code'),r.code,12,'S03',0,'autocomplete="off" autocapitalize="characters"')}<p class="sub">${t('只用教師指定的代號，請勿填寫姓名。','Use the agreed class code. Do not enter a name.')}</p>`):''}
  ${p.items.map((q,i)=>panel(`<div class="row"><strong class="px-qno">${digits(i+1)}</strong><b>${types(en())[q.type]}</b><span class="sub push">${q.points} ${t('分','pt')}</span></div>
    <h2 class="break" id="px-stem-${i}">${e(q.stem||t('待補問題','Missing question'))}</h2>
    ${q.type==='short'?preview?`<div class="px-lines"></div>`:texts('response',t('你的答案','Your answer'),chosen[i],500,t('請說明理由。','Explain why.'),4,'data-idx="'+i+'"'):
     `<div class="px-q-options" role="group" aria-labelledby="px-stem-${i}">${q.options.map((v,j)=>b('answer',`<strong>${letter(j)}</strong><span>${e(v||'—')}</span>${!preview&&chosen[i].includes(j)?icon('check'):''}`,'px-choice',i+'-'+j,preview?'disabled':on(chosen[i].includes(j)))).join('')}</div>`}`,'px-question px-q-'+i)).join('')}
  ${!preview?panel(`<h2>${transcribe?t('同學的意見','Peer feedback'):t('給出題同學的一句話','A note to the writer')}</h2>
  ${transcribe?'':`<p class="sub">${t('寫下題號和一個具體例子。由教師看過再轉達，意見不計分。','Name the item and give an example. Your teacher reviews notes before passing on feedback. Notes are ungraded.')}</p>${peer.prompts()}`}
  ${texts('feedback',t('意見（可選）','Note (optional)'),r.note,noteLimit,transcribe?t('照原卷抄錄。','Copy the note as written.'):t('選一句開頭，或直接在這裏寫。','Choose a starter or write your own.'),3)}
  <label class="px-field pw-clarify"><span>${t('想請對方再說明哪一題？','Which item needs clarification?')}</span>
  <select data-select="flag"><option value="0">${t('暫時沒有','None')}</option>${p.items.map((_,i)=>`<option value="${i+1}" ${r.flag===i+1?'selected':''}>${t('第 '+(i+1)+' 題','Item '+(i+1))}</option>`).join('')}</select></label>
  ${transcribe?b('record',art('check',t('核對後加入本班','Record this response')),'primary full large'):b('return',art('save',t('下載答卷給教師','Download response')),'primary full large')}`,'pw-feedback'):''}</div>`
 }
 const progress=({form:p,reply:r},transcribe=false)=>{
  const n=r.answers.filter(filled).length
  return `${title(t('作答進度','Progress'),'<b>'+n+' / '+p.items.length+'</b>')}
   <progress class="px-progress" aria-label="${t('作答進度','Progress')}" max="${p.items.length}" value="${n}"></progress>
   <div class="px-index">${r.answers.map((a,i)=>num('jump',i,false,filled(a),true)).join('')}</div>
   <p class="sub">${codeOK(r.code)?transcribe?t('請核對代號和回答。短答會交由教師另行評分。','Check the code and answers. Mark short answers separately.'):t('所有題目完成後，請下載答卷交給教師。','Download the completed response and give it to your teacher.'):t('請先填上代號，例如 S03。','First add a code such as S03.')}</p>`
 }
 function take(s){
  return `<div class="px-cols"><div>${answerForm(s.form,s.reply)}</div><aside class="flow px-aside">${panel(`<div class="flow px-progress-text">${progress(s)}</div>
   ${b('return',art('save',t('下載答卷','Download response')),'primary full large')}
   ${b('blankPDF',art('print',t('下載空白試卷','Get blank quiz')),'full')}
   ${b('print-quiz',art('print',t('列印空白試卷','Print blank quiz')),'light full')}
   <p class="sub">${t('請交回原始 PDF。此處不會自動傳送答卷。','Return the original PDF yourself. Nothing is sent automatically.')}</p>`)}</aside></div>`
 }

 const formats=()=>({correction:t('個人訂正卷','Correction sheet'),quiz:t('同學試卷','Student quiz'),key:t('教師評卷本','Teacher key'),answer:t('個人答卷','Response'),report:t('班級總覽','Class overview'),feedback:t('出題回饋','Author feedback')})
 const privateNotice=()=>`<p class="px-hint">${t('「檔案」內的作品檔可保留草稿和評閱進度，可能有私人內容。請勿交給同學。','The workspace file under File may include private drafts, keys and marks. Never give it to peers.')}</p>`
 async function pdf(kind,value,isDemo=false){
  if(busy){say(t('正在製作 PDF，請稍候。','A PDF is being prepared.'));return}
  const token=rev(),at=idx()
  const recipient=kind==='correction'?dialog.querySelector('[data-select=recipient]'):null
  const name=kind==='correction'?value.id+'-'+value.code:kind==='report'?'':kind==='answer'?value.form.id+'-'+value.reply.code:kind==='feedback'?value.paper.id+'-'+value.paper.author:value.id+'-'+value.author
  const note=dialog.querySelector('[data-px-note]')
  if(note)note.textContent=t('正在製作 PDF…','Creating PDF…')
  else say(t('正在製作 PDF…','Creating PDF…'))
  busy=true
  try{
   const file=await folio(kind,value,en(),isDemo)
   if(kind==='correction'&&(!recipient?.isConnected||!note?.isConnected||recipient.selectedOptions[0]?.dataset.code!==value.code))return
   if(!still(token,at)){if(note)note.textContent='';say(t('內容已改，請再下載。','The work changed. Download again.'));return}
   download('014-'+(isDemo?'SAMPLE-':'')+({correction:'CORRECTION',quiz:'QUIZ',answer:'ANSWER',key:'TEACHER-KEY',report:'TEACHER-CLASS',feedback:'FEEDBACK'}[kind])+(name?'-'+name:'')+'.pdf',file,'application/pdf')
   const msg=formats()[kind]+t('已要求下載，請核對檔案。',' requested. Check your downloads.')
   if(note)note.textContent=msg
   else say(msg)
  }catch{
   const msg=t('未能建立 PDF。請檢查內容或縮短長文後再試。','Could not create the PDF. Check the content or shorten long passages and try again.')
   if(note)note.textContent=msg
   else say(msg)
  }finally{busy=false}
 }
 function share(p){
  const problems=issues(p)
  if(problems.length){
   const groups=new Map()
   for(const [i,key] of problems){
    if(!groups.has(i))groups.set(i,[])
    groups.get(i).push(key)
   }
   if(groups.size===1){
    const [[i]]=groups
    return jumpTo(p,i,progressFor(p,i).first)
   }
   // One destination per item. Always resolve the public item before its private guide.
   const rows=Array.from(groups).sort(([a],[b])=>a<0?1:b<0?-1:a-b).map(([i,keys])=>{
    const key=progressFor(p,i).first
    const count=keys.length>1?`<small>${t('尚欠 '+keys.length+' 項',keys.length+' to fix')}</small>`:''
    return b('goto',`<b>${i===-1?t('卷首','Cover'):'Q'+(i+1)}</b><span>${words(t,key)}</span>${count}`,'px-issue',i,'data-aim="'+key+'"')
   })
   show(t('出卷前請補上','Complete before sharing'),`<div class="flow">${rows.join('')}</div>`);return
  }
  show(t('分開交給兩個人','Two copies, two recipients'),`<div class="flow">
    <h3 class="break">${e(p.title)} · ${p.id}</h3>
    ${clueNotice(p)}
    ${tryQuiz()}
    <p class="sub">${t('兩份 PDF 均可直接列印，也可用原始 PDF 在本工具開啟。修改試卷後，請重新下載兩份。','Both PDFs print on A4 and reopen here. Use the original files. After any change, send both again.')}</p>
    <div class="px-savebox"><h3>1　${t('給同學','To a classmate')}</h3><p>${t('不附評卷本。同學在「同學作答」開啟這份試卷。','No key. Open this PDF in Take.')}</p>
    ${b('pdf',art('save',t('下載同學試卷 PDF','Download quiz PDF')),'primary full','quiz')}
    ${b('print-quiz',art('print',t('列印無答案試卷','Print without answers')),'full')}
    <p class="sub">${t('紙本答卷可由教師在「全班評閱」選擇相同版本後輸入。','For paper returns, enter responses under the matching version in Review.')}</p></div>
    <div class="px-savebox secure"><h3>2　${t('只交教師','Teacher only')}</h3><p>${t('內含答案和評分準則。教師在「全班評閱」與答卷一併匯入。','Includes the answers and guide. Import with responses in Review.')}</p>
    ${b('pdf',art('save',t('下載教師評卷本 PDF','Download teacher key PDF')),'full','key')}</div>
    <p role="status" data-px-note></p>${privateNotice()}
    <details><summary>${t('網絡慢？另存小檔案','Compact alternative')}</summary><div class="row">${b('small',t('同學試卷','Quiz')+' .ddquiz','','quiz')}${b('small',t('只交教師','Teacher')+' .ddkey','','key')}</div></details>
    </div>`)
 }
 function newPaper(){
  show(t('開始出卷','Start writing'),`<div class="flow">
  ${b('start',art('plus',t('空白試卷','Blank quiz')),'primary large',-1)}
  <div class="px-inquiry"><h3>${t('常識科模擬卷','General Studies mock paper')}</h3>
  <p class="sub">${t('用模擬紀錄出三題，共 10 分。提供逐題提示，題目、選項和答案由你撰寫。','Write three items for 10 marks. Start with fictional records and prompts. Supply the questions, choices and key.')}</p>
  <div>${inquiryIDs.map((id,i)=>b('inquiry',`<small>${t(i?'沙田 · 公平測試':'葵青 · 校園減廢',i?'Sha Tin · Fair tests':'Kwai Tsing · Waste')}</small><b>${e(plan(id,en()).title)}</b>`,'',id)).join('')}</div></div>
  <h3>${t('只提供資料，問題由你設計','Use the source. Write your own question.')}</h3>
  <div class="px-sources">${materialIDs.map(id=>b('source',`<img src="data:image/jpeg;base64,${plates[id==='010'&&en()?'010en':id]}" alt=""><small>${id}</small><b>${e(material(id,en()).title)}</b>`,'light',id)).join('')}</div>
  <h3>${t('改寫範例試卷','Adapt a completed paper')}</h3>
  ${[2,0,1].map(i=>b('start',art('file',sample(i,en()).title),'large',i)).join('')}
  <p class="sub">${t('只會更換出卷草稿，答卷和評閱資料會保留。','This replaces the draft only. Responses and the teacher inbox stay intact.')}</p>
  ${b('$save',art('save',t('先儲存工作區','Save workspace first')),'flat')}</div>`)
 }
 const upload=k=>area.querySelector(k===1?'#px-open':'#px-inbox')?.click()
 const review=reviewDesk(c,{panel,title,pdf,privateNotice,texts,answerForm,progress,toggle,checkReply,focus,peer})
 function errorBox(msg){show(t('未能開啟','Could not open'),`<p class="break">${msg}</p>`)}
 async function importFiles(files,kind){
  if(!files.length)return
  const stamp=rev(),token=++seq
  if(files.length>860){errorBox(t('請分批收卷，每次最多 860 份。','Import up to 860 files at a time.'));return}
  const list=[]
  let bytes=0
  for(const file of files){
   if(!still(stamp,kind)||token!==seq)return
   let text=''
   try{text=await readUpload(file)}catch{}
   bytes+=text.length
   if(bytes>12000000){errorBox(t('這批檔案過大，請分開匯入。','Batch too large. Split it into smaller groups.'));return}
   list.push(text)
  }
  if(!still(stamp,kind)||token!==seq){say(t('工作已變更，請再選擇檔案。','Work changed. Choose the files again.'));return}
  const s=get()
  if(kind===1){
   let x
   try{x=read(list[0])}catch{errorBox(t('請使用「同學試卷」的原始 PDF 或 .ddquiz。重新列印或掃描的 PDF 不能讀取。','Use the original student PDF or .ddquiz. Scans and reprinted PDFs cannot be read.'));return}
   if(x.kind!=='quiz'){errorBox(t('這不是同學試卷。請使用檔名有 QUIZ 的原始 PDF。','Please open the original QUIZ PDF, not a response or teacher copy.'));return}
   if(s.form.id===x.payload.id&&JSON.stringify(s.form)===JSON.stringify(x.payload)){say(t('已開啟相同的試卷，作答進度已保留。','This quiz is open. Responses kept.'));return}
   if((s.reply.code||s.reply.note||s.reply.flag||s.reply.answers.some(filled))&&!confirm(t('現有答卷會被取代。已另存答卷並要繼續嗎？','Replace the current attempt? Continue only if you have kept a copy.')))return
   set(start(x.payload));focus('[data-text=code]');return
  }
  const {list:library,counts:n,errors}=collect(s.library,list)
  if(!set({...s,library},false)){errorBox(t('工作區空間不足，已保留原有資料。請先另存並分批匯入。','Not enough room. Nothing changed. Save your workspace and use smaller batches.'));return}
  review.real();render()
  show(t('收卷結果','Import result'),`<div class="flow">
   <h3>${t('新增 '+n.keys+' 份評卷本、'+n.replies+' 份答卷。',n.keys+(n.keys===1?' key':' keys')+' and '+n.replies+(n.replies===1?' response':' responses')+' added.')}</h3>
   ${errors.length?`<p>${t('以下 '+errors.length+' 份未加入，原有紀錄已保留。',errors.length+' not added. Existing records were kept.')}</p>
   <div class="px-reject">${errors.map(({i,why})=>`<p class="break"><b>${e(files[i].name)}</b> · ${words(t,why==='duplicate'?'duplicateFile':why)}</p>`).join('')}</div>
   <p class="sub">${t('請選原始評卷本和答卷。缺少評卷本時，請連同未加入的答卷再次匯入。','Use original key and response files. For an unmatched version, import both together again.')}</p>`:''}
   <p>${t('請核對試卷版本和班內代號。按「檔案」儲存工作區。','Check codes and versions. Save your workspace under File.')}</p>
   ${b('$close',t('回到全班評閱','Review papers'),'primary')}</div>`)
 }
 function top(i){
  const tasks=[t('我來出卷','Write'),t('同學作答','Take'),t('全班評閱','Review')]
  const back=b('live-mode',art('back',t('模式','Modes')),'flat lr-back','home','aria-label="'+t('返回模式選擇','Choose a mode')+'"')
  const student=`<div class="seg">${tasks.slice(0,2).map((label,n)=>b('$task',label,'',n,on(n===i))).join('')}</div>`
  const join=b('live-mode',art('link',t('加入課堂','Join class')),'lr-open-join','join')
  const nav=c.assigned?tabs(tasks):back+(i===2?`<strong class="lr-review-title">${tasks[2]}</strong>`:student+(i===0?join:''))
  return `<div class="px-top"><div class="px-nav lr-studio-nav">${nav}</div>
  <div class="row tight">
  ${i===0?writer.nav()
   :i===1?`<input type="file" id="px-open" accept=".ddquiz,.pdf,application/pdf" hidden>${b('import',art('open',t('開啟同學試卷','Open quiz PDF')),'primary')}`:
   `<input type="file" id="px-inbox" accept=".ddkey,.ddanswer,.pdf,application/pdf" multiple hidden>${b('import',art('open',t('收取評卷本及答卷','Import keys & responses')),'primary')}`}
  </div></div>`
 }
 function sync(p){
  const replace=(selector,content)=>{const x=area.querySelector(selector);if(x)x.innerHTML=content}
  if(idx()===0){
   writer.sync(p,current,stage);live.sync()
  }else if(idx()===1)replace('.px-progress-text',progress(p))
 }
 const changePaper=(s,redraw=true)=>{
  s.paper.id=uid()
  if(set(s,redraw)&&!redraw)sync(s.paper)
 }
 const input=(el,ev)=>{
  if(el.dataset.live)return live.field(el)
  const key=el.dataset.text
  if(!key)return
  const s=get(),v=el.value
  if(idx()===0){
   if(['title','subject','author','context'].includes(key))s.paper[key]=v
   else if(key==='caption'&&s.paper.figure){s.paper.figure.caption=v;area.querySelector('.px-insert img').alt=v||t('共用圖像','Shared figure')}
   else if(key==='option')s.paper.items[current].options[+el.dataset.idx]=v
   else if(['topic','stem','reason'].includes(key))s.paper.items[current][key]=v
   else return
   changePaper(s,false)
  }else if(idx()===1){
   if(key==='response')s.reply.answers[+el.dataset.idx]=v
   else if(key==='code')s.reply.code=v
   else if(key==='feedback'){s.reply.note=v;area.querySelector('.pw-note-hint').textContent=''}
   if(set(s,false))sync(s)
  }else review.input(s,key,v,el,ev)
 }
 async function attachPicture(file){
  if(!file||idx()!==0)return
  const token=++seq,stamp=rev(),note=area.querySelector('#px-fig-status')
  if(note)note.textContent=t('正在處理圖像…','Preparing the figure…')
  let figure
  const clear=()=>{if(note&&note.isConnected&&token===seq)note.textContent=''}
  try{figure=await importFigure(file)}catch{
   clear()
   if(still(stamp,0)&&token===seq)errorBox(t('請選擇小於 12 MB、2,400 萬像素以內的 PNG、JPG 或 WebP。原有內容已保留。','Use PNG, JPG or WebP up to 12 MB and 24 MP. The paper is unchanged.'))
   return
  }
  if(token!==seq)return
  clear()
  if(!still(stamp,0)||current!==-1){say(t('編輯中的資料已改變，請再選圖。','Draft changed. Select the image again.'));return}
  const s=get();s.paper.figure=figure;changePaper(s);focus('[data-text=caption]')
 }
 function change(el){
  if(el.type==='file'&&el.id.startsWith('px-')){
   const files=Array.from(el.files||[]);el.value=''
   if(el.id==='px-picture')return attachPicture(files[0])
   return importFiles(files,idx())
  }
  const s=get()
  if(idx()===2)return review.change(s,el)
  if(el.dataset.live)return live.field(el)
  if(el.dataset.number){
   const minutes=el.dataset.number==='minutes',n=+el.value
   const obj=minutes?s.paper:s.paper.items[current],k=minutes?'minutes':'points'
   if(!Number.isInteger(n)||n<1||n>(minutes?180:20)){
    el.value=obj[k];say(minutes?t('請輸入 1 至 180 分鐘。','Use 1–180 minutes.'):t('每題 1 至 20 分。','Use 1–20 points.'));return
   }
   if(n!==obj[k]){obj[k]=n;changePaper(s,false)}
  }
  if(el.dataset.select==='flag'){s.reply.flag=+el.value;set(s,false)}
 }
 function switchKind(s,kind){
  const q=s.paper.items[current]
  if(!kinds.includes(kind)||q.type===kind)return
  const letters=x=>x==='one'||x==='many'
  const loss=letters(q.type)&&letters(kind)?q.key.length>1:q.key.length||letters(q.type)&&q.options.some(Boolean)
  if(loss&&!confirm(t('更換題型會重設選項或正解。保留問題和評分說明，繼續嗎？','Changing type will reset choices or the key. Keep the question and guide and continue?')))return
  s.paper.items[current]=changeKind(q,kind,en())
  changePaper(s)
 }
 function toggle(array,k,multiple){return multiple?(array.includes(k)?array.filter(n=>n!==k):[...array,k].sort((a,b)=>a-b)):[k]}
 function action(op,v,el){
  const s=get(),i=idx()
  if(op.startsWith('live-'))return live.action(op.slice(5),v,el)
  if(op==='zoom-figure'){
   const expanded=el.classList.toggle('px-expanded')
   el.setAttribute('aria-pressed',String(expanded))
   el.setAttribute('aria-label',expanded?t('縮小圖像','Shrink image'):t('放大圖像','Enlarge image'))
   el.querySelector('span').textContent=expanded?t('縮小 −','Zoom out −'):t('放大 ＋','Zoom ＋')
   el.closest('figure').scrollIntoView({block:'nearest'})
   return
  }
  if(op==='import'){upload(i);return}
  if(op==='print-quiz'&&i<2){
   if(i===0&&issues(s.paper).length)return share(s.paper)
   close()
   c.print(printCopy())
   return
  }
  if(op==='jump'){const x=area.querySelector('.px-q-'+v);x?.scrollIntoView({block:'start'});x?.querySelector('button,textarea')?.focus({preventScroll:true});return}
  if(op==='small'){
   const data=i===0?s.paper:s.reply
   if(i===1&&!matches(s.form,data))return send(s)
   download('014-'+v+'-'+data.id+'.dd'+v,packet(v,data),'application/octet-stream')
   say(t('請核對下載檔案。','Check your downloads.'));return
  }
  if(i===2)return review.action(s,op,v,el)
  if(i===1){
   if(op==='note-start')return peer.begin(s,v)
   if(op==='answer'){
    const [n,k]=v.split('-').map(Number),a=s.reply.answers
    a[n]=toggle(a[n],k,s.form.items[n].type==='many');set(s)
   }
   if(op==='return')return send(s)
   if(op==='blankPDF')return pdf('quiz',s.form)
   return
  }
  const p=s.paper,q=p.items[current],n=+v
  if(op==='turn-item'){
   const target=turnItem(current,n,p.items.length)
   if(target!==current)locate(target)
   return
  }
  if(live.writing()&&p.items.length>=5&&['next-item','append','duplicate'].includes(op))return say(t('課堂每人最多五題。','Up to five classroom items.'))
  if(op==='kind')return switchKind(s,v)
  if(op==='tools')return writer.tools(p,current)
  if(op==='contents')return writer.contents(p,current)
  if(op==='edit'){close();locate(current<0?Math.min(last,p.items.length-1):current,'[data-text=stem]');return}
  if(op==='try-item')return playItem(p)
  if(op==='play-choice'||op==='play-check')return playAction(q,op,v)
  if(op==='notes'){
   stage=stage==='notes'?'write':'notes'
   render()
   if(stage==='notes'){
    const notes=area.querySelector('.pw-optional')
    if(notes.getBoundingClientRect().bottom>area.querySelector('.pw-footer').getBoundingClientRect().top)
     notes.scrollIntoView({block:'center',behavior:'instant'})
    focus('[data-text=topic]',false)
   }else focus('[data-a=notes]')
   return
  }
  if(op==='finish-paper'){
   if(!requireItem(p,'done'))return
   return live.writing()?live.submit():share(p)
  }
  if(op==='next-item'){
   if(el.classList.contains('pw-another')&&!requireItem(p,'done'))return
   if(p.items.length>=maxItems)return
   p.items.push(question('one',en()));close()
   p.id=uid();if(set(s,false))locate(p.items.length-1,'[data-text=stem]')
   return
  }
  if(op==='attach'){area.querySelector('#px-picture')?.click();return}
  if(op==='remove-figure'){delete p.figure;changePaper(s);return}
  if(op==='pdf')return pdf(v,p)
  if(op==='share')return share(p)
  if(op==='new')return newPaper()
  if(op==='start'||op==='source'||op==='inquiry'){
   if(!untouched(p)&&!p.id.startsWith('EXAMPLE')&&!confirm(t('這會換掉正在編寫的試卷。要繼續嗎？','Replace the quiz you are writing?')))return
   const paper=op==='source'?seeded(v,en()):op==='inquiry'?inquiry(v,en()):n<0?empty():sample(n,en())
   if(paper&&set({paper},false)){close();last=0;locate(0,'[data-text=stem]')}
   return
  }
  if(op==='try-quiz'&&!c.assigned&&!issues(p).length){
   const next=rehearsal(p,c.peek(1))
   if(next.action==='replace'&&!confirm(t('「同學作答」已有另一份作答紀錄。要用這份試卷取代嗎？如要保留原稿，請取消並先儲存工作區。','Replace the other response in Take? Cancel and save your workspace first to keep it.')))return
   if(c.useTask(1,next.state))focus('[data-text=code]')
   return
  }
  if(op==='preview'){
   const complete=!issues(p).length
   const message=!complete?t('先檢查題面，再按下載按鈕補齊資料。','Read the student copy, then use the PDF button to check for gaps.'):
    c.assigned?t('本次任務只限出卷。請檢查題面有沒有暗示答案，給同學時只交試卷 PDF。','This task is for writing only. Check for clues and give classmates only the QUIZ PDF.'):
    t('逐題檢查有沒有暗示答案。自行試答會保留出卷草稿，給同學時只交試卷 PDF。','Look for clues in each question. Trying the quiz keeps your draft. Give peers only the QUIZ PDF.')
   show(t('同學所見的試卷','Student preview'),`<div class="flow">
    ${clueNotice(p)}
    <p class="sub">${message}</p>
    ${complete?tryQuiz():''}
    ${answerForm(strip(p),null,true)}${b('print-quiz',art('print',t('列印無答案試卷','Print without answers')),'', '', off(!complete))}${b('$close',t('繼續出題','Keep writing'),'light')}</div>`,{wide:true})
   return
  }
  if(op==='pick'||op==='cover'||op==='goto'){
   return jumpTo(p,op==='cover'?-1:n,el.dataset.aim||'')
  }
  if(op==='add'){
   show(t('選擇題型','Pick an item type'),`<div class="flow">${kinds.map(k=>b('append',types(en())[k],'large',k)).join('')}<p class="sub">${t('單選、是非及多選自動對答案，多選須全部選對。短答題由教師評分。每卷最多 20 題。','Only exact sets earn marks. Teachers mark short answers. Up to 20 items.')}</p></div>`)
   return
  }
  if(op==='append'||op==='duplicate'){
   if(p.items.length>=maxItems)return
   close()
   if(op==='duplicate'){p.items.splice(current+1,0,structuredClone(q));current++}
   else{p.items.push(question(v,en()));current=p.items.length-1}
   changePaper(s,false);locate(current);return
  }
  if(!q)return
  if(op==='key')q.key=toggle(q.key,n,q.type==='many')
  else if(op==='add-opt')q.options.push('')
  else if(op==='rm-opt'){
   if(q.options[n]&&!confirm(t('要刪除這個選項嗎？','Remove this choice?')))return
   q.options.splice(n,1);q.key=q.key.filter(k=>k!==n).map(k=>k>n?k-1:k)
  }else if(op==='delete'){
   if(p.items.length<2||!confirm(t('要刪除這道題目嗎？','Delete this question?')))return
   close();stage='write';p.items.splice(current,1);current=Math.min(p.items.length-1,current)
  }else if(op==='move'){
   if(!p.items[current+n])return
   close();p.items.splice(current,1);current+=n;p.items.splice(current,0,q)
  }else return
  changePaper(s)
  if(op==='add-opt')focus('[data-text=option][data-idx="'+(q.options.length-1)+'"]')
  if(op==='delete'||op==='move')area.querySelector('.px-editor')?.scrollIntoView({block:'start'})
 }
 function checkReply(s){
  if(!codeOK(s.reply.code)){say(t('請輸入 1 至 12 個英文字母或數字作代號。','Use a code of 1 to 12 letters or digits.'));focus('[data-text=code]');return}
  const n=s.reply.answers.findIndex(a=>!filled(a))
  if(n!==-1){say(t('第 '+(n+1)+' 題尚未完成。','Please finish item '+(n+1)+'.'));action('jump',String(n));return}
  return true
 }
 function send(s){if(checkReply(s))return pdf('answer',s)}
 function hint(){
  const i=idx()
  if(i===2)return review.steps()
  if(i===1)return [
   ['[data-a=import]',t('開啟試卷','Open a quiz'),t('選擇同學給你的原始試卷 PDF。也可以先用畫面的範例。','Choose the original QUIZ PDF or try the sample shown here.')],
   ['[data-text=code]',t('使用代號','Use a class code'),t('只輸入班內代號，例如 S03。','Use a class code such as S03.')],
   ['.px-question [data-a=answer],.px-question [data-text=response]',t('獨立完成','Work independently'),t('逐題作答。多選須全部正確。可在卷末提出一個修改建議。','Answer every item. Select all correct answers. Leave a suggestion at the end.')],
   ['[data-a=note-start]',t('給同學一句話','Leave a note'),t('可以選一句開頭，再舉例。只有主動選了題號，才會記下該題需要說明。','Pick a starter and add an example. Only the separate item selector requests clarification.')],
   ['[data-a=return]',t('把答卷交給教師','Return the response'),t('下載原始答卷 PDF，核對後自行交回。','Download, check, then give the original response PDF to your teacher.')]]
  const preview=['[data-a=preview]',t('檢查同學所見的題面','Check the student copy'),t('細讀預覽，找出可能暗示答案的詞句或圖像。','Read the preview for words or images that give away the answer.')]
  const finish=['[data-a=share]',t('下載兩份 PDF','Download two PDFs'),t('先補卷名、科目和出題代號。同學只收試卷，教師另收評卷本。','Add a title, subject and author code. Share the quiz with peers and the key only with a teacher.')]
  if(current<0)return [
   ['[data-text=title]',t('為試卷命名','Name the quiz'),t('用一句話提示大家將要考甚麼。','Pick a title that hints at the topic.')],
   ['[data-text=author]',t('用代號','Use a code'),t('只填班內代號，例如 W14。','Use a class code such as W14.')],
   ['.pw-shared summary',t('共用資料','Shared material'),t('加入作答所需的資料或圖像。','Add a passage or a picture if needed.')],preview,finish]
  const q=get().paper.items[current]
  return [
   ['[data-text=stem]',t('先寫一道題目','Start with a question'),t('輸入題目。用左右箭嘴切換題目，按題號可直接跳至另一題。','Write a question. Use the arrows to switch or tap the number to jump.')],
   ['[data-a=kind]',t('選擇題型','Select a type'),t('選單選、多選、是非或短答，再按需要調整分值。','Pick a question type and set how many marks it earns.')],
   q.type==='short'?['.pw-credit [data-text=reason]',t('短答怎樣給分？','Mark a written answer'),t('寫下可接受的答案和每個得分點。這項必填，只供評卷。','Add an acceptable answer and marks for each part. This private guide is required.')]:
    ['[data-a=key]',t('設定正解','Set a key'),t('填好選項，點左邊的字母選正解。','Write the choices and tap the correct letter or letters.')],
   ['[data-a=notes]',t('有需要才補充','Optional notes'),q.type==='short'?t('可另寫考核重點，方便教師按重點比較。','Add a focus if you want the teacher to compare related items.'):t('可寫考核重點和理由，也可直接試答、再出一題或完成出卷。','Add a focus or reason if useful. You can also try the item, add another or finish now.')],
   ['[data-a=finish-paper]',t('完成試卷','Finish your quiz'),t('補上卷名、科目和出題代號。只把試卷交給同學，評卷本另交教師。','Add the title, subject and author code. Give peers the quiz and only the teacher the key.')]]
 }
 return {
  input,action,change,steps:()=>live.active()?live.steps():hint(),mount(){writer.mount();live.mount()},
  enter(i,why){seq++;live.enter(i,why);if(!['undo','redo'].includes(why)){current=0;last=0;stage='write';review.real()}},
  reading(s,i){
   if(i===0)return [s.paper.title,s.paper.items.length+t(' 題',s.paper.items.length===1?' item':' items'),points(s.paper)+t(' 分',' pt')].join(' · ')
   if(i===1)return s.form.title+' · '+s.reply.answers.filter(filled).length+' / '+s.form.items.length
   return t('將出題質素和答題表現分開討論。','Discuss design and attainment separately.')
  },
  render(s,i){
   if(i===0&&current>=s.paper.items.length){current=s.paper.items.length-1;stage='write'}
   if(i===0&&live.active()){
    if(current<0&&live.writing())current=0
    return live.html(()=>writer.render(s.paper,current,stage))
   }
   return `<div class="wrap px-root ${i===0?'pw-root':''}">${top(i)}${i===0?writer.render(s.paper,current,stage):i===1?take(s):review.html(s)}
   ${i===1?`<details class="px-alt"><summary>${t('另存小檔案','Save a compact copy')}</summary>${b('small',t('下載小答卷','Compact response')+' .ddanswer','','answer')}</details>`:''}</div>`}
 }
}
