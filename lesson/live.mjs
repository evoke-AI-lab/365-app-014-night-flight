import {modeBar} from './mode-bar.mjs'
import {startMode} from './modes.mjs'
import {empty,issues,clues,letter} from './profile.mjs'
import {untouched} from './draft.mjs'
import {folio} from './folio.mjs'
import {printableQuiz} from './print.mjs'
import {classUI} from './live-ui.mjs'

const prefix=(process.env.NEXT_PUBLIC_BASE_PATH||'').replace(/^\.$/,'')
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export function liveClass(c,editor){
 const {area,close,say,idx,render,download,t,en,get,set}=c
 const offline=location.protocol==='file:'
 const params=new URLSearchParams(location.search)
 const x={mode:startMode(location.search,c.assigned,idx()),session:null,room:params.get('room')||'',alias:'',title:'',
  tab:'lobby',school:'',schools:[],quick:false,count:3,seconds:20,query:'',show:'all',error:'',pending:false,busy:false,edit:false,
  staticSite:offline,managed:!!prefix,preview:document.documentElement.hasAttribute('data-dd365-review'),disconnected:false,picks:[],ready:false,offset:0}
 const views=classUI(c,x),bar=modeBar(c)
 const active=()=>!!x.mode&&idx()===0&&!c.assigned
 const home=()=>active()&&x.mode==='home'
 const writing=()=>active()&&x.mode==='student'&&x.session?.phase==='write'&&x.edit
 function refresh(){
  if(!active())return
  const el=document.activeElement,field=el?.dataset.live
  const start=field?el.selectionStart:null,end=field?el.selectionEnd:null
  render()
  if(field){
   const node=area.querySelector('[data-live="'+field+'"]')
   node?.focus({preventScroll:true})
   if(Number.isInteger(start)&&typeof node?.setSelectionRange==='function')node.setSelectionRange(start,end)
  }
 }
 const focus=sel=>area.querySelector(sel)?.focus({preventScroll:true})
 const own=()=>x.session?.mine
 const changeAddress=()=>{
  if(c.assigned)return
  const u=new URL(location.href)
  for(const k of ['mode','room'])u.searchParams.delete(k)
  if(x.mode!=='home')u.searchParams.set('mode',x.mode==='student'&&!x.session?'join':x.mode||'student')
  if(x.session)u.searchParams.set('room',x.session.code)
  try{history.replaceState(null,'',u)}catch{}
 }
 let epoch=0,cycle,ticker,checking=false
 function exit(destination=''){
  if(!x.mode&&!destination)return
  epoch++;clearTimeout(cycle);clearInterval(ticker);ticker=null
  x.mode=destination;x.loading=false;x.staticSite=offline;x.schools=[];x.school='';x.session=null;x.pending=false;x.disconnected=false;x.ready=false;x.error='';x.edit=false;x.alias='';x.room='';x.query='';x.show='all';x.quick=false;x.picks=[]
  changeAddress()
 }
 function message(code){
  const z={
   denied:t('暫時未能連上課堂。請檢查連線再試。','Could not reach the class. Check your connection and try again.'),
   missing:t('找不到這個課堂。請核對房號，或向教師查詢。','Class not found. Check the code or ask the teacher.'),
   forbidden:t('此帳戶沒有這個課堂的權限，請核對學校和登入身分。','Check your school and account. You do not have access to this class.'),
   school:t('請選擇這次上課的學校。','Choose the school for this class.'),
   rejoin:t('此瀏覽器尚未加入。請輸入代號。','Enter your class code and nickname to join.'),
   paused:t('教師已暫停收題，請稍候。','The teacher has paused submissions. Please wait.'),
   capacity:t('人數或房間已達上限。請教師檢查已開的課堂。','Class limit reached. Ask the teacher to check active rooms.'),
   alias:t('輸入 1 至 16 個字的名字或學號，可用中文、數字和英文字母。','Use 1–16 characters. Letters, Chinese characters and digits are welcome.'),
   taken:t('這個代號已有人使用，請選擇另一個。','This nickname is taken. Choose another.'),
   different:t('你已使用另一代號加入，請重新進入課堂。','You already joined with a different nickname. Reopen this class.'),
   title:t('請為課堂命名，最多 40 字。','Give this class a title of up to 40 characters.'),
   duplicate:t('已選相同的題幹。請只保留其中一道。','Keep only one item with this wording.'),
   quantity:t('請核對題數。不可多於現有的不重複題目。','Check the number of distinct available items.'),
   noquick:t('請先選最少一道選擇題或是非題。','Choose at least one choice or true / false item.'),
   incomplete:t('請先完成題目、正解或給分準則。','Complete the item and its key or marking guide.'),
   review:t('有同學修改了題目，請再核對選題。','The bank has changed. Review the selection again.'),
   locked:t('本題已鎖定。','This question has closed.'),
   already:t('已收到你的答案。','Your answer has already been recorded.'),
   active:t('已有課堂。請返回原來的教師頁。','A class is open. Return to the original teacher browser.'),
   signin:t('請重新登入課堂入口。','Please sign in again.'),
   stale:t('另一頁已交了新版。請先核對最新版本。','Another tab submitted a revision. Check the latest version.'),
   clue:t('公開文字可能洩露答案。請修改後再交。','The public text may give away the key. Revise it before submitting.')
  }
  return z[code]||t('未能完成操作。請檢查輸入和課堂狀態。','Unable to complete this step. Check the input and class status.')
 }
 async function send(op,fields={}){
  const ctrl=new AbortController(),kill=setTimeout(()=>ctrl.abort(),8000)
  let reply,staticSite=false
  try{
   const response=await fetch(prefix+'/api/classroom',{method:'POST',credentials:'same-origin',mode:'same-origin',referrerPolicy:'strict-origin',cache:'no-store',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({role:x.mode,code:x.session?.code||x.room,op,...fields}),signal:ctrl.signal})
   staticSite=[200,404,405,501].includes(response.status)
   reply=await response.json()
   if([404,405,501].includes(response.status)&&!['missing','rejoin','forbidden','signin'].includes(reply?.error))throw Error()
  }catch{throw Error(staticSite?'static':'denied')}finally{clearTimeout(kill)}
  if(reply.error)throw Error(reply.error.code==='unauthenticated'?'signin':typeof reply.error==='string'?reply.error:'denied')
  return reply
 }
 function update(v,force=false){
  if(!v||v.absent)return
  if(v.now)x.offset=v.now-Date.now()
  const before=x.session
  if(v.same){
   if(v.online&&before?.players){
    const active=new Set(v.online)
    for(const p of before.players)p.online=active.has(p.id)
    for(const node of area.querySelectorAll('[data-presence]')){
     const here=active.has(node.dataset.presence)
     node.classList.toggle('lr-online',here)
     node.title=here?t('在線','Online'):t('暫時離線','Offline')
    }
   }
   return
  }
  if(before&&v.revision<before.revision)return
  if(v.closed){exit('teacher');render();say(t('已關房，課堂記錄已清除。','Class closed and records cleared.'));return}
  const start=!before
  const next=v.round?.turn!==before?.round?.turn
  const phase=before?.phase!==v.phase
  if(next||phase)x.picks=v.round?.picks||[]
  x.session=v
  if(start){
   x.room=v.code;x.alias=v.mine?.alias||'';x.edit=!!v.mine&&!v.mine.version;x.tab='lobby';x.count=3
   changeAddress()
  }
  if(v.phase==='write'&&before&&phase)x.tab='lobby'
  if(start||phase||next)close()
  if(phase||next)window.scrollTo({top:0,behavior:'instant'})
  if(!force&&!start&&!phase&&!next){
   if(writing()||x.mode==='student'&&v.phase==='write'){
    if(v.mine.version===before.mine.version&&v.accepting===before.accepting){sync();return}
   }
   if(x.mode==='teacher'&&v.phase==='write'&&x.tab==='pick'&&before.revision===v.revision)return
   if(x.mode==='teacher'&&before.revision===v.revision&&same(v.players,before.players))return
   if(v.phase==='playing'&&v.round.answered!==before.round.answered&&same(v.round.picks,before.round.picks)){
    const node=area.querySelector('[data-count=answered]')
    if(node)node.textContent=v.round.answered
    return
   }
  }
  refresh()
 }
 function lost(code){
  if(code==='denied'||code==='static'){x.disconnected=true;status();return}
  if(['missing','rejoin','signin','forbidden'].includes(code)){
   x.session=null;x.alias='';x.error=code;x.ready=true;x.disconnected=false;x.picks=[]
   clearTimeout(cycle);close();refresh()
  }
 }
 function status(){
  if(x.session&&Date.now()+x.offset>=x.session.expires){epoch++;x.pending=false;lost('missing');return}
  const el=area.querySelector('[data-offline]')
  if(el){
   el.hidden=!x.disconnected
   for(const node of area.querySelectorAll('.lr-result,.lr-game,.lr-card,.lr-board,.lr-meters,.lr-pick,.lr-export,.lr-people,.lr-sent'))
    node.hidden=x.disconnected
  }
  const d=area.querySelector('[data-remaining]')
  if(d&&x.session?.round){
   const r=x.session.round
   const ms=Math.max(0,r.deadline-Date.now()-x.offset)
   const secs=x.session.phase==='playing'?Math.ceil(ms/1000):0
   if(d.textContent!==String(secs))d.textContent=secs
   const bar=area.querySelector('[data-live-clock]')
   if(bar)bar.style.setProperty('--pct',Math.max(0,Math.min(100,100*ms/(1000*r.seconds)))+'%')
   if(!secs)for(const el of area.querySelectorAll('[data-a=live-pick],[data-a=live-answer]'))el.disabled=true
  }
 }
 function schedule(){
  clearTimeout(cycle)
  if(active()&&x.session)cycle=setTimeout(poll,x.session.phase==='playing'?760:1400)
 }
 async function poll(){
  if(!active()||!x.session||checking||x.pending){schedule();return}
  const id=epoch
  checking=true
  try{
   const v=await send('state',{revision:x.session.revision})
   if(id===epoch&&!x.pending){x.disconnected=false;status();update(v)}
  }catch(err){if(id===epoch)lost(err.message)}
  finally{checking=false;schedule()}
 }
 async function detect(){
  const id=epoch
  try{
   if(x.mode==='teacher'){
    const options=await send('options')
    if(id!==epoch)return
    x.managed=options.managed;x.schools=options.schools
    x.school=x.schools.length===1?x.schools[0].key:''
    if(!x.title)x.title=t('今天的班級小測','Our class quiz')
   }
   if(x.room||x.mode!=='display'){
    const v=await send('state',{probe:x.mode!=='display'})
    if(id!==epoch)return
    if(x.mode==='student'&&!x.room&&v.mine){
     // A remembered class is a suggestion. Let the student enter a different room.
     x.room=v.code;x.alias=v.mine.alias
    }else update(v,true)
   }
  }catch(err){
   if(id!==epoch)return
   if(err.message==='static'&&x.mode!=='display'){
    x.staticSite=true;return
   }
   if(x.mode==='display'||!['missing','rejoin'].includes(err.message))x.error=err.message==='static'?'denied':err.message
  }finally{
   if(id===epoch){x.ready=true;refresh();schedule();if(x.mode==='student'&&!x.session)focus(x.room?'[data-live=alias]':'[data-live=room]')}
  }
 }
 async function command(op,fields={}){
  if(x.pending)return
  const id=++epoch;x.pending=true;x.error='';clearTimeout(cycle)
  const pressed=area.querySelectorAll('[data-a^=live-]')
  for(const b of pressed)b.setAttribute('aria-busy','true')
  try{
   const v=await send(op,fields)
   if(id!==epoch)return
   if(op==='submit')x.edit=false
   x.disconnected=false
   update(v,true)
   if(op==='submit')say(t('教師已收到你的題目。','Your questions reached the teacher.'))
  }catch(err){
   if(id!==epoch)return
   if(x.session){say(message(err.message));lost(err.message)}
   else{x.error=err.message;refresh()}
  }finally{
   if(id===epoch){x.pending=false;for(const b of pressed)b.removeAttribute('aria-busy');schedule()}
  }
 }
 function mount(){
  const host=x.mode==='teacher'&&(x.ready||x.staticSite)&&!['forbidden','signin','denied'].includes(x.error)
  bar(!active()?idx()===2?'review':'student':host?'host':x.mode==='student'||x.mode==='display'?x.mode:'home')
  if(!active()||home()||x.staticSite)return
  if(!ticker)ticker=setInterval(status,200)
  if(!x.ready&&!x.loading){
   x.loading=true
   const here=epoch
   Promise.resolve().then(()=>{if(here===epoch)return detect()}).finally(()=>{if(here===epoch)x.loading=false})
  }
  if(x.tab==='pick'&&x.session?.bank&&x.session.phase==='write'){
   views.adjust()
   views.filter()
  }
  status()
 }
 function field(el){
  const k=el.dataset.live
  if(!['title','alias','room','school','count','seconds','query','show','quick'].includes(k))return
  const value=el.type==='checkbox'?el.checked:el.value
  // A second change event on blur must not move the bank under the pointer.
  if(x[k]===value)return
  x[k]=value
  if(k==='query'||k==='show')views.filter(true)
  if(k==='quick')views.adjust()
  if(k==='school'&&x.schools.some(s=>s.key===value))el.removeAttribute('aria-invalid')
  if(x.error===k&&String(value).trim()||['room','alias'].includes(k)&&['missing','taken','different','rejoin'].includes(x.error)){
   x.error=''
   area.querySelector('.lr-form .lr-warning')?.remove()
  }
 }
 function sync(){
  if(!writing())return
  const n=area.querySelector('[data-count=items]')
  if(n)n.textContent=c.get().paper.items.length
 }
 function submit(){
  if(!writing()||!x.session.accepting){say(message('paused'));return}
  const p=get().paper
  if(p.items.length>5)return say(t('課堂只收一至五題。請保留原稿，另備五題以內的課堂稿。','Submit up to five items. Save your full draft before trimming it.'))
  if(p.context.trim()||p.figure)return say(t('課堂只收獨立題。請先儲存原稿，在個人出卷移除共用資料或圖片。','Class items must stand alone. Save the draft, then remove shared text or images in Write.'))
  const error=issues(p).find(([i])=>i>=0)
  if(error){editor.showItem(error[0],error[1]);return}
  if(clues({...p,title:'',subject:''}).length)return say(message('clue'))
  if(own().version&&same(own().items,p.items)){x.edit=false;refresh();return}
  if(own().version&&!confirm(t('重交會取代你上次的所有題目，教師須重新選題。確定重交？','Replace the previous submission? Your teacher will need to select your revised questions again.')))return
  return command('submit',{items:p.items,version:own().version})
 }
 function go(target){
  if(c.assigned||!['student','teacher','home','join'].includes(target))return
  const mode=target==='student'?'':target==='join'?'student':target
  close();exit(mode)
  if(idx()!==0)c.switchTo(0)
  else render()
  window.scrollTo({top:0,behavior:'instant'})
  if(!mode)focus('[data-text=stem]')
  if(mode==='home')focus('[data-a=live-mode][data-v=teacher]')
 }
 function enter(i,why){
  if(c.assigned)return
  if(i!==0){exit();return}
  if(['open','exercise','reset'].includes(why)||why==='undo'&&home()||why==='redo'&&home()){
   if(!writing())exit()
  }
 }
 async function save(which){
  if(x.busy)return
  const s=x.session
  if(which==='card'?!s.card:!s.bank)return
  const selected=s.bank?views.chosen():[],kind=which==='all'?'bank':which
  const paper={author:'CLASS14',id:s.paperId,title:s.title,subject:'014',minutes:Math.max(5,selected.length*2),context:'',items:selected.map(o=>o.q)}
  if(which==='print')return c.print(printableQuiz(paper,en()))
  const all=s.bank?.map(o=>({...o.q,alias:o.alias,n:o.n,position:s.selected.indexOf(o.id)+1}))
  if(which==='json'){
   const packet={format:'DD365-Class-Bank',version:1,title:s.title,paperId:s.paperId,items:all.map(q=>({...q,
    answer:q.type==='short'?q.reason:q.key.map(j=>letter(j)+'. '+q.options[j]).join(' · ')}))}
   download('014-ALL-KEYS-'+s.code+'.json',JSON.stringify(packet,null,2),'application/json;charset=utf-8')
   return
  }
  x.busy=true
  const tag=which==='all'?'ALL-KEYS':kind==='key'?'TEACHER-KEY':kind.toUpperCase()
  const data=which==='all'?{...paper,items:all}:kind==='card'?{...s.card,title:s.title,id:s.code,challenge:s.challenge}:kind==='standings'?
   {...s.report,title:s.title,id:s.code,challenge:s.challenge,items:s.report.items.map(z=>({...z,...s.bank.find(o=>o.id===z.id).q}))}:paper
  const filename='014-'+tag+'-'+(which==='quiz'||which==='key'?s.paperId:s.code)+'.pdf'
  const trigger=area.querySelector('[data-a=live-save][data-v="'+which+'"]')
  if(trigger){trigger.disabled=true;trigger.textContent=t('製作中…','Preparing…')}
  try{
   const blob=await folio(kind,data,en())
   if(s.code===x.session?.code){download(filename,blob,'application/pdf');say(t('已要求下載，請核對檔案。','Check your downloads.'))}
  }catch{say(t('未能製作 PDF。請保留課堂，先下載完整題庫 JSON。','Could not create the PDF. Keep the class open and save the bank JSON.'))}
  finally{x.busy=false;refresh()}
 }
 async function copyLink(){
  if(x.mode!=='teacher'||!x.session)return
  const url=views.joinUrl(),id=epoch
  try{
   await navigator.clipboard.writeText(url)
   if(epoch===id)say(t('已複製加入連結。','Join link copied.'))
  }catch{
   if(epoch!==id)return
   c.show(t('複製加入連結','Copy join link'),`<label class="lr-field">
    <span>${t('請選取以下網址並複製給同學。','Select this link and copy it for your class.')}</span>
    <textarea id="lr-join-href" readonly rows="4" spellcheck="false">${c.e(url)}</textarea></label>`,{focus:'#lr-join-href'})
   c.dialog.querySelector('#lr-join-href')?.select()
  }
 }
 function action(op,v){
  if(x.pending)return
  if(op==='mode')return go(v)
  if(op==='copy')return copyLink()
  if(op==='exit')return go(x.mode==='student'?'student':'home')
  if(op==='retry'){x.error='';x.ready=false;refresh();return}
  if(op==='create'){
   if(x.schools.length>1&&!x.school){
    x.error='school';refresh();const sel=area.querySelector('[data-live=school]')
    sel?.setAttribute('aria-invalid','true');sel?.focus();return
   }
   return command(op,{title:x.title,...(x.school?{school:x.school}:{})})
  }
  if(op==='join'){
   x.room=x.room.trim()
   if(!/^\d{6}$/.test(x.room)){x.error='missing';refresh();focus('[data-live=room]');return}
   return command(op,{alias:x.alias.trim()})
  }
  const s=x.session
  if(!s)return
  if(op==='close'){
   if(!x.busy&&confirm(t('關房會立即清除全部題目、答案和成績。已下載需要的檔案嗎？','Closing clears questions, answers and results now. Have you downloaded what you need?')))return command(op)
   return
  }
  if(op==='admit')return command(op,{accepting:!s.accepting})
  if(op==='remove'){
   if(confirm(t('移除這位同學及其題目？原有代號將可再用。','Remove this participant and their items? Their nickname will be available again.')))return command(op,{id:v})
   return
  }
  if(op==='tab'){x.tab=v;refresh();return}
  if(op==='view'){x.edit=false;refresh();return}
  if(op==='edit'){
   const p=get().paper
   if(own()?.items.length&&!same(own().items,p.items)&&untouched(p)){
    const fresh=empty();fresh.items=own().items
    set({paper:fresh},false);editor.resetItem()
   }
   x.edit=true;refresh();return
  }
  if(op==='save')return save(v)
  if(op==='pick'){
   if(s.phase!=='playing'||s.round.picks.length)return
   const j=Number(v)
   x.picks=s.round.question.type==='many'?(x.picks.includes(j)?x.picks.filter(n=>n!==j):[...x.picks,j]):[j]
   refresh();return
  }
  if(op==='answer')return command(op,{turn:s.round.turn,picks:x.picks})
  if(op==='random')return command(op,{count:Number(x.count),quick:x.quick})
  if(['choose','raise','lower','clear'].includes(op)){
   const ids=[...s.selected],i=ids.indexOf(v)
   if(op==='choose'){if(i>=0)ids.splice(i,1);else ids.push(v)}
   if(op==='clear')ids.length=0
   if((op==='raise'||op==='lower')&&i>=0){const j=i+(op==='raise'?-1:1);if(j>=0&&j<ids.length)[ids[i],ids[j]]=[ids[j],ids[i]]}
   return command('select',{ids})
  }
  if(op==='start'){
   if(!confirm(t('已核對題意和正解？開始後會停止收題，短答只保留在紙卷。','Checked the wording and keys? Starting closes submissions. Short answers stay on the paper.')))return
   return command(op,{seconds:Number(x.seconds),paperId:s.paperId})
  }
  if(op==='restart'&&!confirm(t('保留題庫和選題，清除本局成績再收題？','Keep the bank and selection, clear scores and reopen writing?')))return
  if(['lock','reveal','next','finish','restart'].includes(op))return command(op)
 }
 area.addEventListener('keydown',ev=>{
  if(!active()||ev.key!=='Enter'||ev.isComposing)return
  const field=ev.target?.dataset.live
  if(field==='room')focus('[data-live=alias]')
  else if(field==='title'||field==='alias')action(field==='title'?'create':'join')
  else if(field==='count'&&x.session)action('random')
  else return
  ev.preventDefault()
 })
 window.addEventListener('online',()=>{if(x.session)poll()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&x.session)poll()})
 return {active,writing,home,enter,html:draw=>views.html(draw,message),steps:views.steps,action,mount,submit,sync,field}
}
