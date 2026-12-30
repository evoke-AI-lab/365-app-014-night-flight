import {chooseMode,invitation} from './modes.mjs'
import {qrcode} from 'qrcode-generator'
import {professor} from './stationery.mjs'
import {types} from './folio.mjs'
import {letter,label,points} from './profile.mjs'
import {matchUI} from './live-match.mjs'

export function classUI(c,x){
 const {b,t,e,en,off,on,art,icon,area,get}=c
 const btn=(action,name,style='',value='',attrs='')=>b('live-'+action,name,style,value,attrs)
 const save=(name,tag,style='')=>btn('save',art('save',name),style,tag,off(x.busy))
 const link=(href,text,cls='')=>`<a class="btn ${cls}" target="_blank" rel="noopener noreferrer" href="${e(href)}">${text}</a>`
 const badge=(a,content)=>`<span class="lr-badge">${icon(a,17)}${content}</span>`
 const select=(k,v,rows,caption)=>`<label class="lr-field"><span>${caption}</span><select data-live="${k}">${rows.map(([id,title])=>`<option value="${e(id)}" ${String(id)===String(v)?'selected':''}>${e(title)}</option>`).join('')}</select></label>`
 const text=(k,v,caption,hint,n,attrs='')=>`<label class="lr-field"><span>${caption}</span><input data-live="${k}" value="${e(v)}" placeholder="${e(hint)}" maxlength="${n}" autocomplete="off" autocapitalize="off" spellcheck="false" ${attrs}></label>`
 const projector=(s,role)=>invitation(s.address,role,s.code,x.preview&&en())
 const draw=(success=false)=>`<div class="lr-illustration" aria-hidden="true"><svg viewBox="0 0 300 190"><g stroke="#1d3861" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
 <path d="M25 82C61 2 246 9 259 99S98 196 50 159Q6 139 25 82" fill="#e1f5f3" stroke="none"/>
 <path d="M40 133C19 99 90 68 117 72c27 4 27 32 7 27-17-4 10-62 94-53" stroke="#5982c2" stroke-dasharray="5 8" fill="none"/>
 <g transform="rotate(10 185 101)"><rect x="112" y="49" width="126" height="96" rx="11" fill="#a5baff"/><rect x="106" y="42" width="126" height="96" rx="11" fill="#fff"/>
 <path d="M127 65h85m-85 20h55m-55 19h85m-85 18h38" stroke="#92aadb" stroke-width="5"/>
 <path d="M191 33l-18 21-18-21 18-19Z" fill="#ffda50"/>
 <path d="M187 117l8 8 19-23" stroke="#008265" stroke-width="7" fill="none"/></g>
 <path d="M257 52l5-13 5 13 13 4-13 5-5 13-5-13-12-5zm-27 98 6-11 4 11 12 5-12 4-4 12-6-12-10-4z" fill="#ffcf47"/>
 <path d="M36 73l-4-16m19 6 9-16m-42 45-8-6" fill="none" stroke="#f27652" stroke-width="6"/></g></svg>${professor(success)}</div>`
 let cached=''
 let qr=''
 function codeImage(href){
  if(cached!==href){
   const code=qrcode(0,'M');code.addData(href);code.make()
   const n=code.getModuleCount()
   let path=''
   for(let y=0;y<n;y++)for(let z=0;z<n;z++)if(code.isDark(y,z))path+='M'+(z+4)+' '+(y+4)+'h1v1h-1z'
   qr=`<svg class="lr-qr" role="img" aria-label="${t('加入課堂二維碼','Scan to join')}" viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="#102441" d="${path}"/></svg>`
   cached=href
  }
  return qr
 }
 const review=()=>b('$task',art('open',t('評閱已收試卷','Review returned papers')),'flat lr-returned','2')
 function setup(message){
  const teacher=x.mode==='teacher',screen=x.mode==='display'
  if(!x.staticSite&&!x.ready)return `<p class="lr-wait" role="status">${t('正在連接課堂…','Connecting…')}</p>`
  const offline=x.staticSite
  if(screen)return `<section class="lr-panel lr-wait"><h1>${t('投影已暫停','Projection paused')}</h1><p>${offline?t('請開啟平台上的投影連結。','Use the projector link on your school platform.'):message(x.error||'missing')}</p>${offline?'':btn('retry',t('重新連接','Reconnect'),'primary')}</section>`
  const stop=['forbidden','signin','denied'].includes(x.error)
  const warning=x.error&&!stop?`<p class="lr-warning" role="alert">${message(x.error)}</p>`:''
  const action=teacher?t('開啟課堂','Open class'):t('加入課堂','Join a class')
  const school=x.schools.length>1?select('school',x.school,[['',t('請選擇學校','Choose a school')],...x.schools.map(s=>[s.key,s.name])],t('上課學校','School')):
   x.schools.length===1?`<p class="lr-school">${icon('book',18)}<strong>${e(x.schools[0].name)}</strong></p>`:''
  const form=teacher?`${school}
   ${text('title',x.title,t('課堂名稱或出題主題','Class title or question topic'),t('例如：冷熱小偵探','e.g. Heat detectives'),40)}
   <p class="lr-help">${t('開房後，把投影頁的二維碼或房號交給同學。','Open the room, then share the QR code or room code from the projector page.')}</p>
   ${btn('create',art('arrow',action),'primary lr-big')}
   <p class="sub">${t('最多 40 人。兩小時後自動清除，請先下載成果。','Up to 40 participants. Save your work before the room clears in two hours.')}</p>`:
   `${text('room',x.room,t('六位房號','Six-digit room code'),'000000',6,'inputmode="numeric"')}
   ${text('alias',x.alias,t('名字或學號','Name or student number'),t('例如：小海、007','e.g. Kai or 007'),16)}
   <p class="lr-help">${t('請用化名或班內代號。教師會看到代號及你提交的題目和答案。','Use a nickname or class code. Your teacher can see it and the questions and keys you submit.')}</p>
   ${btn('join',art('arrow',t('進入課堂','Join class')),'primary lr-big')}`
  const restriction=x.error==='forbidden'&&teacher?t('請使用有教師或管理員權限的學校帳戶開房。','A school teacher or administrator account is required to host a class.'):message(x.error)
  const notice=offline?(teacher?t('請從學校平台開啟「出卷研究所」，用教師帳戶開房。','Open Paper Exchange on your school platform and sign in as a teacher to host a class.'):
   t('請從學校平台加入課堂，或掃描教師展示的二維碼。你仍可繼續獨立出題。','Join on your school platform or scan the QR code shown by your teacher. You can keep writing independently.')):restriction
  const controls=offline||stop?`<p role="status" class="lr-tip">${notice}</p>
    ${offline||x.error==='forbidden'?btn('mode',art('pen',t('自己出題','Write on my own')),'primary lr-big','student'):btn('retry',t('重新連接','Reconnect'),'primary')}`:form
  return `<div class="lr-setup"><section class="lr-story">
   ${draw(teacher)}
   <div>${badge(teacher?'book':'pen',teacher?t('教師模式','Teacher mode'):t('學生模式','Student mode'))}
    <h1>${teacher?t('全班一起出卷','Build a quiz together'):t('把好問題帶進課堂','Bring your questions')}</h1>
    <p>${teacher?t('收集同學的題目，編成試卷或主持限時競答。','Collect questions, make a paper or host a timed class quiz.'):t('可攜帶已寫的題目，加入後再決定交給教師的內容。','Keep the questions you have written. Choose what to share after joining.')}</p></div>
   </section><section class="lr-panel lr-form">
   <h2>${action}</h2>${warning}${controls}
   ${teacher&&!stop?review():''}
   </section></div>`
 }
 function lobby(s,display=false){
  const join=projector(s,'student')
  return `<section class="lr-board ${display?'lr-board-large':''}">
   <div>
    <div class="lr-kicker">${icon('link',18)} ${s.accepting?t('掃碼加入','Scan to join'):t('已暫停收題','Submissions paused')}</div>
    <h1>${e(s.title)}</h1>
    <p class="lr-code-title">${t('房號','Room code')}</p><strong class="lr-code">${s.code}</strong>
    <p>${t('掃描二維碼，或在學生模式按「加入課堂」輸入房號。','Scan the QR code or choose Join class in Student mode and enter the code.')}</p>
    ${display?'':`<div class="lr-tools">${link(projector(s,'display'),art('eye',t('開啟投影頁','Open projector')),'lr-project')}${btn('copy',art('link',t('複製加入連結','Copy join link')),'lr-try')}</div>`}
   </div><div class="lr-ticket">${codeImage(join)}<small>${t('學生入口','Student link')}</small></div></section>
   <div class="lr-meters">${[[s.people,t('已加入','Joined')],[s.writers,t('已交題','Submitted')],[s.count,t('題庫題數','Questions')]].map(([n,k])=>`<div><strong>${n}</strong><span>${k}</span></div>`).join('')}</div>`
 }
 function bankTools(s){
  return `<section class="lr-panel lr-export"><div><h3>${t('完整題庫與答案','All questions and keys')}</h3>
   <p>${t('包括未選題，共 '+s.count+' 題。含代號，只供教師使用。',s.count+(s.count===1?' item.':' items, including unselected questions.')+' Contains nicknames. Teacher only.')}</p></div>
   <div class="lr-tools">${save('PDF','all')}${save('JSON','json')}</div></section>`
 }
 function participants(s){
  return `<section class="lr-panel"><div class="lr-between"><h2>${t('收題進度','Submissions')}</h2>
   <div class="lr-tools">${btn('admit',s.accepting?t('暫停收題','Pause'):t('繼續收題','Resume'))}${btn('tab',art('arrow',t('選題組卷','Choose items')),'primary','pick',off(!s.count))}</div></div>
   ${s.people?`<div class="lr-people">${s.players.map(m=>`<div class="lr-person"><i data-presence="${m.id}" class="${m.online?'lr-online':''}" title="${m.online?t('在線','Online'):t('暫時離線','Offline')}"></i><strong>${e(m.alias)}</strong>
    <span class="${m.count?'lr-ok':''}">${m.count?t('已交 '+m.count+' 題',m.count+' submitted'):t('編寫中','Writing')}</span>
    ${btn('remove',icon('x'),'flat ico',m.id,'aria-label="'+e(t('移除 ','Remove ')+m.alias)+'"')}</div>`).join('')}</div>`:`<p class="lr-empty">${t('等候同學加入。請把「投影頁」分享給全班，保留此頁作教師操作。','Waiting for writers. Project the separate display and keep this teacher page private.')}</p>`}
   <p class="sub">${t('移除參加者會一併刪除其題目。','Removing a player also removes their items.')}</p>
  </section>`
 }
 const chosen=()=>{const s=x.session;return s.selected.map(id=>s.bank.find(o=>o.id===id)).filter(Boolean)}
 const poolSize=()=>new Set(x.session.bank.filter(o=>!x.quick||o.q.type!=='short').map(o=>o.q.stem.normalize('NFKC').toLowerCase().replace(/\s+/gu,''))).size
 function adjust(){
  const input=area.querySelector('[data-live=count]')
  if(!input)return
  const max=Math.min(20,poolSize())
  input.max=String(max);input.value=String(x.count=Math.min(Math.max(1,Number(x.count)||1),max))
  const random=area.querySelector('[data-a=live-random]')
  if(random)random.disabled=!max
 }
 function filter(reset=false){
  if(reset){
   const scroller=area.querySelector('[data-scroll=bank]')
   if(scroller)scroller.scrollTop=0
  }
  const needle=x.query.trim().toLowerCase()
  let count=0
  for(const item of area.querySelectorAll('[data-bank]')){
   const entry=x.session.bank.find(v=>v.id===item.dataset.bank)
   item.hidden=!entry||x.show==='quick'&&entry.q.type==='short'||x.show==='picked'&&!x.session.selected.includes(entry.id)||
    !!needle&&!(entry.alias+' '+entry.q.stem+' '+entry.q.topic).toLowerCase().includes(needle)
   if(!item.hidden)count++
  }
  const empty=area.querySelector('[data-none]');if(empty)empty.hidden=count!==0
 }
 function pick(s){
  const list=chosen(),quick=list.filter(z=>z.q.type!=='short').length,max=Math.min(20,poolSize())
  if(!s.count)return `<p class="lr-empty">${t('等候第一題。','Waiting for the first item.')}</p>`
  return `<div class="lr-pick"><div class="lr-source">
   <section class="lr-panel lr-random"><div class="lr-tools">
    <label>${t('抽取','Draw')} <input type="number" min="1" max="${max}" value="${e(Math.min(max,Number(x.count)||1))}" data-live="count"> ${t('題','items')}</label>
    ${btn('random',art('swap',t('隨機抽題','Random pick')),'lr-violet','',off(max===0))}
    <label><input type="checkbox" data-live="quick" ${x.quick?'checked':''}>${t('只抽競答題','Game items only')}</label>
   </div><p>${t('隨機抽題會取代現有選題。題幹相同只取一題。','Drawing replaces the selection. Matching stems appear once.')}</p></section>
   <div class="lr-search">${text('query',x.query,t('搜尋題庫','Find an item'),t('題目、重點或代號','Question, focus or nickname'),80)}
    ${select('show',x.show,[['all',t('全部題目','All items')],['picked',t('已選題目','Selected')],['quick',t('可競答','Game-ready')]],t('顯示','Show'))}</div>
   <div class="lr-questions" data-scroll="bank">${s.bank.map(o=>{
    const n=s.selected.indexOf(o.id),q=o.q
    return `<article data-bank="${o.id}" class="lr-panel lr-item ${n>=0?'lr-chosen':''}">
     <div class="lr-between"><span class="lr-tag">${e(o.alias)} · ${types(en())[q.type]} · ${q.points} ${t('分','pt')}</span>
      ${btn('choose',n>=0?art('check',t('已選 ','Q')+(n+1)):art('plus',t('選用','Select')),n>=0?'lr-check':'',o.id,on(n>=0)+off(n<0&&list.length>=20))}
     </div><h3>${e(q.stem)}</h3>
     ${q.options.map((v,i)=>`<p class="${q.key.includes(i)?'lr-key':''}"><b>${letter(i)}</b> ${e(v)} ${q.key.includes(i)?icon('check',16):''}</p>`).join('')}
     <div class="lr-rationale"><b>${q.type==='short'?t('給分準則','Marking guide'):t('正解 ','Key ')+label(q.key)}</b>${q.topic.trim()?' · '+e(q.topic):''}${q.reason.trim()?'<p>'+e(q.reason)+'</p>':''}</div>
    </article>`
   }).join('')}<p class="lr-empty" data-none hidden>${t('沒有符合的題目。','No matching items.')}</p></div>
   </div><aside class="lr-panel lr-selection">
    <div class="lr-between"><h2>${t('我的選題','My paper')} · ${list.length}/20</h2>${list.length?btn('clear',t('清空','Clear'),'flat'):''}</div>
    ${list.length?`<div class="lr-order" data-scroll="order">${list.map((o,n)=>`<div><b>${n+1}</b><span title="${e(o.q.stem)}">${e(o.q.stem)}</span>
      ${btn('raise','↑','ico flat',o.id,off(!n)+' aria-label="'+t('上移第 '+(n+1)+' 題','Move item '+(n+1)+' up')+'"')}
      ${btn('lower','↓','ico flat',o.id,off(n===list.length-1)+' aria-label="'+t('下移第 '+(n+1)+' 題','Move item '+(n+1)+' down')+'"')}
      ${btn('choose',icon('x'),'ico flat',o.id,'aria-label="'+t('取消第 '+(n+1)+' 題','Deselect item '+(n+1))+'"')}</div>`).join('')}</div>
      <div class="lr-between"><b>${t('紙卷滿分 ','Paper total ')+points({items:list.map(z=>z.q)})}</b>${btn('save',art('print',t('列印','Print')),'flat','print')}</div>
      <div class="lr-tools">${save(t('學生試卷 PDF','Quiz PDF'),'quiz')}${save(t('評卷本 PDF','Key PDF'),'key')}</div>
      <p class="lr-caption">${t('版本 ','Version ')+s.paperId} · ${t('只派發學生試卷。評卷本只供教師。','Only share the quiz. Keep the key private.')}</p>
      <div class="lr-quick"><h3>${icon('bolt')} ${t('可競答 '+quick+' 題',quick+' game-ready')}</h3>
      <p>${quick?t('短答只供紙卷。自己的題目只作練習，未答計零分。','Short answers stay on paper. Own items are practice. Missed items earn zero.'):t('請加入選擇題或是非題才可競答。','Select a choice or true / false item to play.')}</p>
      ${select('seconds',x.seconds,[10,15,20,30,45,60].map(n=>[n,n+t(' 秒',' seconds')]),t('每題限時','Time per item'))}
      ${btn('start',art('play',t('開始競答','Start challenge')),'primary lr-big','',off(!quick))}
      </div>`:`<div class="lr-empty">${t('按題目旁的「選用」，或設定數量後隨機抽題。','Select questions from the bank or draw a random set.')}</div>`}
   </aside></div>`
 }
 const match=matchUI(c,x,{btn,save,draw})
 function header(s){
  const teacher=x.mode==='teacher'
  if(x.mode==='display')return ''
  return `<div class="lr-head">
    ${btn('exit',art('back',teacher?t('選擇模式','Modes'):t('個人出卷','Write solo')),'flat lr-home')}
    ${s?`<strong class="lr-id">${teacher?t('教師','Teacher'):e(s.mine.alias)} · ${s.code}</strong>`:''}
    ${s&&teacher?`<div class="lr-tools">${link(projector(s,'display'),art('eye',t('投影','Project')),'flat')}${btn('close',t('關房','Close class'),'lr-close','',off(x.busy))}</div>`:''}
    ${s&&!teacher&&s.phase==='write'&&x.edit?`<span class="lr-limit"><b data-count="items">${get().paper.items.length}</b> / 5 ${t('題','items')}</span>`:''}
   </div>`
 }
 function html(writer,message){
  if(x.mode==='home')return chooseMode(c)
  const s=x.session,student=x.mode==='student',display=x.mode==='display'
  let page='',editing=false
  if(!s)page=setup(message)
  else if(s.phase!=='write')page=match(s)
  else if(display)page=lobby(s,true)
  else if(student){
   const mine=s.mine
   editing=x.edit
   page=editing?`<div class="lr-submit-note"><span><strong>${e(s.title)}</strong> · ${s.accepting?t('請寫獨立題目，一併交給教師。','Write self-contained items and submit together.'):t('暫停收題，仍可編輯。','Submissions paused. You can keep writing.')}</span>${mine.version?btn('view',t('已交版本','Submitted'),'flat'):''}</div>
    ${writer()}`:`<section class="lr-panel lr-sent">${draw(true)}
     <div>${badge('check',t('已交 '+mine.items.length+' 題',mine.items.length+' submitted'))}
     <h1>${t('題目已送到教師手上','Your teacher has your items')}</h1>
     <p>${t('請留在此頁。教師開始競答時會自動顯示題目。自己出的題目只供練習。','Stay here. The first question will appear when your teacher starts. Your own questions are practice.')}</p>
     <ol>${mine.items.map(q=>'<li>'+e(q.stem)+'</li>').join('')}</ol>
     ${btn('edit',art('pen',t('繼續編寫','Keep writing')))}
    </div></section>`
  }else page=`<div class="lr-tabs">${btn('tab',t('收題進度','Collect')+' · '+s.writers,'','lobby',on(x.tab==='lobby'))}
    ${btn('tab',t('選題組卷','Make a paper')+' · '+s.count,'','pick',on(x.tab==='pick'))}
   </div>${x.tab==='pick'?pick(s):lobby(s)+participants(s)}`
  if(s&&x.mode==='teacher'){
   if(s.count&&(s.phase==='write'||s.phase==='done'))page+=bankTools(s)
   page+=`<p class="lr-expire">${t('教師專用。請只展示投影頁。','Teacher only. Show the separate projector page.')} ${t('於 ','Clears at ')}${e(new Date(s.expires-x.offset).toLocaleTimeString(en()?'en-GB':'zh-HK',{hour:'2-digit',minute:'2-digit'}))}${t(' 自動清除，關房前請先下載。','. Download before closing.')}</p>`
  }
  return `<div class="wrap px-root lr-root ${editing?'lr-work pw-root':''} ${display?'lr-display':''}">
   ${header(s)}<div class="lr-warning" role="status" data-offline hidden>${t('連線中斷或教師已關房。正在重連，請向教師查詢。','The class may have closed or lost connection. Reconnecting. Check with your teacher.')}${btn('exit',student?t('返回個人出卷','Return to writing'):t('返回模式選擇','Modes'))}</div>${page}</div>`
 }
 function steps(){
  const action=(id,z,a,info,help)=>['[data-a="live-'+id+'"]',t(z,a),t(info,help)]
  const s=x.session
  if(x.mode==='display')return [['.lr-display',t('投影頁','Projector'),t('全班只會看到公開進度。','This page only shows public progress.')]]
  if(x.mode==='home')return [
   ['[data-a="live-mode"][data-v="teacher"]',t('主持課堂','Host a class'),t('用教師帳戶開房，收集題目、印卷和主持競答。','Host with your teacher account, collect questions, print papers and run a quiz.')],
   ['[data-a="live-mode"][data-v="student"]',t('獨立出題','Write independently'),t('直接寫題或開啟同學的試卷，也可輸入房號加入課堂。','Start writing or open a classmate’s quiz. Join a class whenever you want.')]]
  if(!s&&(x.staticSite||['forbidden','signin','denied'].includes(x.error)))return [
   ['.lr-tip',t('學校平台','School platform'),t('以學校帳戶登入平台，或返回學生模式獨立出題。','Sign in to your school platform or write independently in Student mode.')]]
  if(!s)return x.mode==='teacher'?[
   ['[data-live=title]',t('訂下主題','Choose a topic'),t('同學會看見主題，請寫清楚要出甚麼題目。','Tell students what to write about. They will see the topic.')],
   action('create','開啟課堂','Open a class','開房後展示投影頁，讓同學掃碼或輸入房號。','Share the projector view so students can scan the QR code or type the room code.')]:
   [action('join','輸入代號','Choose a nickname','核對房號，輸入化名或班內代號。','Check the code and choose a nickname or student number.')]
  if(s.phase==='write'&&x.mode==='student')return x.edit?[
   ['[data-text=stem]',t('先出一題','Write an item'),t('寫好獨立題目及正解，短答須填給分準則。','Write a self-contained question and key. Short answers need a guide.')],
   ['[data-a=contents]',t('切換題目','Switch questions'),t('按題號選題，或用兩側箭嘴。最多五題。','Tap the number or either arrow. Write up to five items.')],
   ['[data-a=finish-paper]',t('交給教師','Submit'),t('完成後一次交出所有題目。留在此頁等候競答。','Submit all your items together and stay here for the challenge.')]]:
   [action('edit','核對題目','Check your work','可重新編寫。教師開賽後，題目會自動出現。','Edit your items or wait for the first round to appear.')]
  if(s.phase==='write'&&x.mode==='teacher')return x.tab==='lobby'?
   [action('admit','收集題目','Collect items','向全班展示投影頁。可暫停收題，避免組卷時被改動。','Project the join screen. Pause submissions before making your paper.'),
    ['[data-a=live-tab][data-v=pick]',t('選題','Choose items'),t('查看題目及答案，自選或隨機組卷。','Review questions and keys, then select or draw a set.')]]:
   s.count?[action('random','選題','Pick items','設定題數，或自行選擇、調整順序。短答只供紙卷。','Draw a set or select and reorder. Short answers stay on paper.')]:
    [action('tab','收題','Collect','請先等同學提交第一題。','Wait for the first submission.')]
  if(s.phase==='done')return [action('save','下載成績表','Keep your results','離開前請先下載。','Download the scorecard before leaving.')]
  if(x.mode==='student'&&(s.phase!=='playing'||s.round.picks.length))return [
   ['.lr-status',t('回顧作答','Check your response'),t('答案送出後不能更改。公布正解後，想一想哪個條件最重要。','A submitted answer is final. When the key appears, consider which condition mattered most.')]]
  return x.mode==='teacher'?[action(s.phase==='playing'?'lock':s.phase==='locked'?'reveal':s.round.index+1===s.round.total?'finish':'next','主持競答','Host','鎖定後才公布答案，再進入下一題。','Lock responses before revealing the key and moving on.')]:
   [action('pick','作答','Answer','點選後送出，每題只可送出一次。','Choose and submit once per item.')]
 }
 return {html,steps,chosen,filter,adjust,joinUrl:()=>projector(x.session,'student')}
}
