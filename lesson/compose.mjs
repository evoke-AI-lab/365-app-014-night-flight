import {points,kinds,strip,letter,label,maxItems} from './profile.mjs'
import {digits,words} from './design.mjs'
import {typeIcon,professor,marker} from './stationery.mjs'
import {progressFor} from './draft.mjs'
import {coaching} from './inquiry.mjs'
import {previewFigure} from './figure.mjs'

export function composer(c,ui){
 const {area,b,art,t,e,icon,off,on,en,show}=c
 const {coverEdit,texts,clueNotice,cue,live}=ui
 const limit=()=>live.writing()?5:maxItems
 const kindNames=()=>en()?{one:'Single',many:'Multiple',bool:'True / false',short:'Short answer'}:{one:'單選',many:'多選',bool:'是非',short:'短答'}
 const title=(p)=>e(p.title.trim()||t('我的小測','My quiz'))
 const unit=n=>n+t(' 分',n===1?' pt':' pts')
 const qName=i=>t('第 '+(i+1)+' 題','Item '+(i+1))
 const keyLabel=(q,j)=>{
  const answer=letter(j)+(q.type==='bool'?' '+q.options[j]:'')
  return t('把 '+answer+' 設為正確答案','Mark '+answer+' as correct')
 }
 const short=(v,n)=>e(v.length>n?v.slice(0,n)+'…':v)
 const tool=(name,title)=>`<span class="pw-tool">${typeIcon(name)}<span>${title}</span></span>`
 function nav(){
  return `<div class="pw-actions">
   ${b('new',art('book',t('新卷與範例','New & samples')),'flat')}
   ${b('preview',art('eye',t('預覽試卷','Preview')),'pw-widescreen')}
   ${b('share',art('save',t('下載試卷','Get PDFs')),'pw-download pw-widescreen')}
  </div>`
 }
 function types(q){
  return `<div class="pw-kinds" role="group" aria-label="${t('題型','Question type')}">
   ${kinds.map(k=>b('kind',tool(k,kindNames()[k]),'pw-kind',k,on(k===q.type))).join('')}
  </div>`
 }
 function header(q,i,p,g){
  const count=p.items.length
  return `<div class="pw-editor-cap">
   <span class="pw-buddy${g.part==='done'?' pw-complete':''}">${professor(g.part==='done')}</span>
   <div class="pw-pages" role="group" aria-label="${t('切換題目','Change question')}">
    ${b('turn-item',icon('back',20),'flat pw-turn',-1,off(i===0)+' aria-label="'+t('上一題','Previous question')+'"')}
    ${b('contents','<span class="pw-number">'+marker+qName(i)+'</span><span class="pw-of"> / '+count+'</span>'+icon('down',15),'flat pw-jump','','aria-label="'+qName(i)+t('，共 '+count+' 題。跳至題目',' of '+count+'. Jump to question')+'"')}
    ${b('turn-item',icon('next',20),'flat pw-turn',1,off(i===count-1)+' aria-label="'+t('下一題','Next question')+'"')}
   </div>
   <div class="pw-cap-tools">
   <label class="pw-value"><input type="number" inputmode="numeric" min="1" max="20" data-number="points" aria-label="${t('這題的分值','Marks for this item')}" value="${q.points}"><span>${t('分','pt')}</span></label>
   ${b('tools',typeIcon('more'),'flat ico','','aria-label="'+t('題目選項','Item actions')+'"')}
   </div>
  </div>`
 }
 function choices(q){
  if(q.type==='short')return `<section class="pw-mark pw-credit">
    ${texts('reason',allocation(q),q.reason,350,t('寫下可接受的答案，每一點值多少分。','Give an acceptable answer and a mark for each part.'),3,'required')}
    <p class="pw-private">${icon('eye',17)}${t('只供評卷使用。同學最多可寫 500 字。','Private guide. Students can write up to 500 characters.')}</p></section>`
  const min=q.type==='many'?3:2, fixed=q.type==='bool'
  const prompt=t(q.type==='many'?'點字母選出所有正解':'點字母選出正解',q.type==='many'?'Tap every correct letter':'Tap the correct letter')
  const chosen=label(q.key)
  const rows=q.options.map((v,j)=>{
   const ok=q.key.includes(j)
   const bubble=`<span>${letter(j)}</span>${ok?'<i>'+typeIcon('tick')+'</i>':''}`
   const attr=on(ok)+' aria-label="'+e(keyLabel(q,j))+'"'
   const pick=fixed?b('key',`<span class="pw-bubble">${bubble}</span><span>${e(v)}</span>`,'px-key flat pw-boolean',j,attr):b('key',bubble,'px-key pw-bubble',j,attr)
   const field=fixed?'':`<label><span class="visually-hidden">${t('選項 ','Choice ')+letter(j)}</span><textarea data-text="option" data-idx="${j}" rows="1" maxlength="125" placeholder="${t('選項 ','Choice ')+letter(j)}" autocomplete="off">${e(v)}</textarea></label>`
   return `<div class="pw-option${ok?' pw-selected':''}">${pick}${field}
    ${!fixed&&q.options.length>min?b('rm-opt',icon('x',18),'flat ico',j,'aria-label="'+t('移除選項 ','Remove choice ')+letter(j)+'"'):''}
   </div>`
  }).join('')
  return `<div class="pw-answers">
    <div class="pw-answers-label"><strong>${prompt}</strong>
    ${!fixed&&q.options.length<6?b('add-opt',art('plus',t('加選項','Add choice')),'flat'):''}</div>
    <div class="pw-rows ${fixed?'pw-pair':''}">${rows}</div>
    ${q.type==='many'?`<p class="sub">${t('最少選兩個正解，並保留一個錯項。','Mark at least two correct choices. Keep one distractor.')}</p>`:''}
    ${chosen?`<span role="status" class="visually-hidden">${t('正解 ','Correct ')+chosen}</span>`:''}</div>`
 }
 function authoring(q,i,p){
  const help=coaching(p,q,en())||cue(p)
  return `${types(q)}
   ${help?`<div class="px-coach">${e(help)}</div>`:''}
   ${p.context||p.figure?`<details class="px-context pw-context"><summary>${icon('book',17)}${t('查看共用資料','View passage')}</summary><p class="break">${e(p.context)}</p>${previewFigure(p.figure,e,t)}</details>`:''}
   <label class="pw-stem">
    <span>${t('你想問甚麼？','What would you like to ask?')}</span>
    <textarea data-text="stem" rows="2" maxlength="400" placeholder="${e(t('在這裏寫下你想問同學的問題…','What would you like to ask your classmates?'))}">${e(q.stem)}</textarea>
   </label>
   ${choices(q)}`
 }
 const allocation=q=>t('這 '+q.points+' 分怎樣分配？（必填）','How will you award '+unit(q.points)+'? (required)')
 const hasNotes=q=>!!(q.topic.trim()||q.type!=='short'&&q.reason.trim())
 function privateNotes(q,open){
  const short=q.type==='short'
  const why=q.key.length?t('為甚麼選 '+label(q.key)+'？（選填）','Why choose '+label(q.key)+'? (optional)'):t('答案理由（選填）','Reason for your answer (optional)')
  const title=short?t('考核重點（選填）','Learning focus (optional)'):t('考核重點和理由（選填）','Focus and reason (optional)')
  return `<section class="pw-optional${hasNotes(q)?' pw-has-notes':''}">
    ${b('notes',icon('pen',17)+'<span>'+title+'</span><span class="pw-saved">'+icon('check',16)+'</span><span class="pw-expand">'+(open?'−':'+')+'</span>','flat pw-notes-link','','aria-expanded="'+open+'" aria-controls="pw-optionals"')}
    <div class="pw-mark" id="pw-optionals"${open?'':' hidden'}>
     ${texts('topic',t('這題想考甚麼？（選填）','What does this question test? (optional)'),q.topic,40,t('例如：分辨光和熱的作用','e.g. How light and heat differ'))}
     ${short?'':texts('reason',why,q.reason,350,t('用證據解釋答案，或指出一個容易混淆的地方。','Give evidence or explain a likely mistake.'),3)}
     <p class="pw-private">${icon('eye',17)}${t('同學的試卷不會顯示這些資料。','These notes stay off the student quiz.')}</p>
    </div>
  </section>`
 }
 function tip(p,i,g){
  if(i<0)return g.first?words(t,g.first):''
  if(g.part==='done')return `<span class="pw-good">${typeIcon('tick')}${t('這題已完成','Item complete')}</span>`
  return !p.items[i].stem.trim()?t('先寫題目，再填選項或給分準則。','Start with a question.'):words(t,g.first)
 }
 const finishLabel=done=>done?live.writing()?t('交給教師','Submit'):t('完成出卷','Finish quiz'):t('檢查這題','Check item')
 function footer(p,i,g){
  const done=g.part==='done',cover=i<0
  const trial=b('try-item',art('play',t('試答這題','Try item')),'pw-trial')
  const finish=b('finish-paper','<span>'+finishLabel(done)+'</span>'+icon('arrow'),'primary pw-next')
  const add=p.items.length<limit()?b('next-item',art('plus',t('再出一題','Add item')),'pw-trial pw-another'):''
  return `<div class="pw-footer${done?' pw-can-finish':''}">
   <div class="pw-hint" role="status">${tip(p,i,g)}</div>
   <div class="pw-row-actions">
   ${cover?b('edit',art('back',t('返回編題','Back')),'flat')+b('share',art('save',t('檢查及下載','Check & download')),'primary pw-next'):trial+add+finish}
   </div>
  </div>`
 }
 function paperRows(p,i,g){
  const doc=strip(p)
  return `<div class="pw-page-head">
   ${b('cover',`<strong>${title(doc)}</strong>${icon('pen',17)}`,'flat pw-paper-title','','aria-label="'+t('編輯卷首與資料','Edit cover & passage')+'"')}
   <div class="pw-printed-meta">${doc.subject?e(doc.subject)+' · ':''}${doc.minutes+t(' 分鐘',' min')}　${unit(points(doc))}</div></div>
   <div class="pw-student-id">${t('作答代號','Student code')}<i></i><span>${t('得分','Score')}</span><i></i></div>
   ${doc.context||doc.figure?`<div class="pw-excerpt">${doc.figure?`<img src="data:image/jpeg;base64,${doc.figure.jpeg}" alt="${e(doc.figure.caption)}">`:''}<p>${short(doc.context,132)}</p></div>`:''}
   <div class="pw-page-list">${doc.items.map((q,n)=>`<button type="button" data-a="pick" data-v="${n}" class="pw-item ${n===i?'pw-active':''}" aria-label="${t('編輯','Edit ')+qName(n)}"${n===i?' aria-current="true"':''}>
     <span class="pw-item-num">${digits(n+1)}</span>
     <span class="pw-print-row"><strong>${q.stem?short(q.stem,126):`<span class="pw-pencil-text">${t('你的問題會出現在這裏','Your question appears here')}</span>`}</strong>
     ${q.type==='short'?'<span class="pw-write-lines"></span>':`<span class="pw-mini-options">${q.options.map((v,j)=>`<span><i class="${q.type==='many'?'pw-box':''}"></i><b>${letter(j)}</b>${v?short(v,58):'<em></em>'}</span>`).join('')}</span>`}
     </span><span class="pw-mini-pt">${unit(q.points)}</span>
    </button>`).join('')}</div>`
 }
 function tray(p,i,g,stage){
  return `<div class="pw-tray">
    <div class="pw-visible-title">${icon('eye',19)}<strong>${t('同學看到的試卷','Student view')}</strong>
      <span class="pw-ticker">${count(p,g)}</span></div>
    <div class="pw-sheet ${g.ready===p.items.length?'pw-complete':''}">
     <div class="pw-page" data-scroll="sheet">${paperRows(p,i,g)}</div>
     <div class="pw-corner">${professor(g.ready===p.items.length)}<span class="pw-bubble-tip">${praise(p,g,stage)}</span></div>
    </div>
    <div class="pw-sheet-tools">
     ${b('cover',art('pen',t('卷首與資料','Cover & passage')),'flat')}
     ${b('next-item',art('plus',t('加一題','Add item')),'flat','',off(p.items.length>=limit()))}
    </div></div>`
 }
 const count=(p,g)=>t('已完成 '+g.ready+' / '+p.items.length+' 題',g.ready+' / '+p.items.length+' ready')
 function praise(p,g,stage){
  if(g.ready===p.items.length)return t('寫好了！','Ready!')
  if(g.part==='cover')return t('為試卷命名！','Name your quiz!')
  if(g.part==='done')return t('完成一題！','One more done!')
  if(g.part==='mark')return t('怎樣給分？','How to score?')
  if(['key','many'].includes(g.first))return t('選出正解！','Pick the key!')
  if(g.first==='empty')return t('填好選項！','Add choices!')
  return t('一起來出題！','Your turn!')
 }
 function mobile(p,i){
  return `<div class="pw-mobile-tools">
   ${b('contents',(p.items.length>1?'<b class="pw-total">'+p.items.length+'</b>':typeIcon('list'))+'<span>'+t('我的試卷','My quiz')+'</span>','flat')}
   ${b('new',art('book',t('新卷','New')),'flat pw-compact-new')}
   ${b('preview',art('eye',t('預覽','Preview')),'flat')}
   ${b('share',art('save',t('下載','PDFs')),'flat')}
  </div>`
 }
 function render(p,i,stage){
  const g=progressFor(p,i),q=p.items[i]
  return `<div class="pw-desk"><div class="pw-book">
    ${mobile(p,i)}
    ${i<0?coverEdit(p):`<section class="pw-inner px-editor">
     ${header(q,i,p,g)}
     ${authoring(q,i,p)}
     ${privateNotes(q,stage==='notes')}
     <div class="pw-cues">${clueNotice(p)}</div>
    </section>`}
    ${footer(p,i,g)}
   </div>${tray(p,i,g,stage)}
  </div>`
 }
 // Preserve mobile line breaks, including on older WebKit without field-sizing.
 function sizeFields(){
  for(const field of area.querySelectorAll('.pw-inner textarea')){
   if(field.closest('[hidden]'))continue
   field.style.height='auto'
   field.style.height=Math.ceil(field.scrollHeight+field.offsetHeight-field.clientHeight)+'px'
  }
 }
 function follow(){
  const sheet=area.querySelector('.pw-page'),row=sheet?.querySelector('.pw-active')
  if(!sheet?.clientHeight)return
  if(!row){sheet.scrollTop=0;return}
  const room=sheet.clientHeight-22,top=row.offsetTop-11
  if(top<sheet.scrollTop||row.clientHeight>=room)sheet.scrollTop=top
  else if(top+row.clientHeight>sheet.scrollTop+room)sheet.scrollTop=top+row.clientHeight-room
 }
 let observer,refit
 function mount(){
  observer?.disconnect()
  cancelAnimationFrame(refit)
  const editor=area.querySelector('.pw-book')
  if(!editor)return
  sizeFields()
  follow()
  let width=editor.clientWidth
  observer=new ResizeObserver(()=>{
   if(width===editor.clientWidth)return
   width=editor.clientWidth
   // Changes to a textarea can resize this same observed page.
   cancelAnimationFrame(refit)
   refit=requestAnimationFrame(()=>{if(editor.isConnected){sizeFields();follow()}})
  })
  observer.observe(editor)
 }
 function sync(p,i,stage){
  const g=progressFor(p,i)
  const el=area.querySelector('.pw-page')
  if(!el)return
  const pos=el.scrollTop
  el.innerHTML=paperRows(p,i,g)
  el.scrollTop=pos
  sizeFields()
  follow()
  if(i>=0){
   const done=g.part==='done'
   area.querySelector('.pw-optional').classList.toggle('pw-has-notes',hasNotes(p.items[i]))
   const row=area.querySelector('.pw-footer')
   // Only update the controls. Choosing a key before typing the final
   // choice must not replace the active textarea or disturb its caret.
   if(row.classList.contains('pw-can-finish')!==done){
    row.classList.toggle('pw-can-finish',done)
    row.querySelector('[data-a=finish-paper] span').textContent=finishLabel(done)
   }
  }
  if(p.items[i]?.type==='short'){
   const label=area.querySelector('[data-text=reason]')?.previousElementSibling
   if(label)label.textContent=allocation(p.items[i])
  }
  const hint=area.querySelector('.pw-hint')
  hint.classList.remove('pw-attention')
  const text=tip(p,i,g)
  if(hint.innerHTML!==text)hint.innerHTML=text
  area.querySelector('.pw-ticker').textContent=count(p,g)
  const sheet=area.querySelector('.pw-sheet')
  const was=sheet.classList.contains('pw-complete'),done=g.ready===p.items.length
  if(was!==done){
   sheet.classList.toggle('pw-complete',done)
   sheet.querySelector('.pw-corner').innerHTML=professor(done)+'<span class="pw-bubble-tip"></span>'
  }
  sheet.querySelector('.pw-bubble-tip').textContent=praise(p,g,stage)
  const buddy=area.querySelector('.pw-buddy'),finished=g.part==='done'
  if(buddy&&buddy.classList.contains('pw-complete')!==finished){
   buddy.classList.toggle('pw-complete',finished)
   buddy.innerHTML=professor(finished)
  }
  const warning=area.querySelector('.pw-cues')
  if(warning)warning.innerHTML=clueNotice(p)
 }
 function contents(p,i){
  const g=progressFor(p,i)
  show(t('我的試卷','My quiz'),`<div class="flow">
   ${live.writing()?'':b('cover',art('pen',title(p))+'<span class="push">'+t('卷首與資料','Cover')+'</span>','light pw-outline-title')}
   <p class="sub">${count(p,g)} · ${unit(points(p))}</p>
   <div class="pw-outline">${p.items.map((q,j)=>b('pick',`<b>${digits(j+1)}</b><span>${short(q.stem.trim()||q.topic.trim()||kindNames()[q.type],50)}</span><small>${unit(q.points)}</small>${g.missing.has(j)?icon('pen'):icon('check')}`,'pw-thumb',j,on(i===j))).join('')}</div>
   ${b('next-item',art('plus',t('加一題','Add item')),'primary','',off(p.items.length>=limit()))}
   ${live.writing()?'':b('new',art('book',t('新卷與範例','New & samples')),'flat')}
  </div>`)
 }
 function tools(p,i){
  show(qName(i),`<div class="flow">
   ${b('duplicate',art('copy',t('複製這題','Duplicate item')),'',i,off(p.items.length>=limit()))}
   <div class="row">${b('move','↑ '+t('上移','Move up'),'stretch',-1,off(!i))}${b('move','↓ '+t('下移','Move down'),'stretch',1,off(i===p.items.length-1))}</div>
   ${b('delete',art('trash',t('刪除這題','Delete item')),'danger flat','',off(p.items.length<2))}
  </div>`)
 }
 return {render,nav,mount,sync,contents,tools}
}
