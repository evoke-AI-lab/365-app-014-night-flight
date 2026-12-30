import {activity,workWords,dd365Lessons} from '../lib/i18n.ts'
import {entryLocale} from './room/boundary.mjs'
import {download} from './room/records.mjs'
import {readStep} from './room/model.mjs'
import {notebook,limit} from './work.mjs'
import {initial,valid} from './profile.mjs'
import {studio} from './view.mjs'
import {symbol} from './drawing.mjs'

const e=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const $=(sel,root=document)=>root.querySelector(sel)
const icon=(name,size=18)=>symbol(name,size)
const asset=name=>(process.env.NEXT_PUBLIC_BASE_PATH||'')+'/work/resources/'+name
const b=(action,label,cls='',value='',attr='')=>`<button type="button" class="btn ${cls}" data-a="${e(action)}" data-v="${e(value)}" ${attr}>${label}</button>`
const on=value=>' aria-pressed="'+!!value+'"'
const off=value=>value?' disabled':''
const art=(name,text)=>icon(name)+'<span>'+text+'</span>'
export function start(){
 const app=$('#app'),head=$('header',app),area=$('#activity'),news=$('#news')
 const source=dd365Lessons.main,codes=activity.tasks.map(t=>t.code),assigned=readStep(location.search)>=0
 const requested=()=>codes.includes(location.hash.slice(1))?location.hash.slice(1):source.code
 let code=requested(),lang=entryLocale==='en'?'en':'zh-HK',epoch=0
 const t=(zh,en)=>lang==='en'?en:zh
 const w=k=>workWords[k][lang],idx=()=>codes.indexOf(code),en=()=>lang==='en'
 const project=notebook({key:source.id,codes,initial:i=>initial(i,lang,new URLSearchParams(location.search).get('source')),valid}),get=()=>project.get(code)
 const file=document.createElement('input')
 file.type='file';file.hidden=true;app.append(file)
 head.innerHTML=['undo','redo','save','open','reset','guide'].map(k=>'<button type="button" data-w="'+k+'"></button>').join('')
 const named=k=>$('[data-w="'+k+'"]',head)
 function status(confirm=null){
  named('undo').disabled=!project.canUndo()
  named('redo').disabled=!project.canRedo()
  window.dispatchEvent(new CustomEvent('dd365:project',{cancelable:true,detail:{channel:'project',dirty:project.dirty(),confirm}}))
 }
 let timeout
 function say(message){
  clearTimeout(timeout);news.textContent=message;news.hidden=false
  timeout=setTimeout(()=>news.hidden=true,3250)
 }
 const dialog=document.createElement('dialog')
 dialog.className='box';dialog.setAttribute('aria-labelledby','box-title');app.append(dialog)
 let dispose=null
 function close(){if(dispose)dispose();dispose=null;if(dialog.open)dialog.close();dialog.replaceChildren()}
 dialog.addEventListener('cancel',ev=>{ev.preventDefault();close()})
 dialog.addEventListener('click',ev=>{
  if(ev.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)close()
 })
 function show(title,content,{wide=false,done=null,focus=''}={}){
  if(dispose)dispose()
  dispose=done;dialog.classList.toggle('wide',wide)
  dialog.innerHTML=`<div class="box-cap"><h2 id="box-title">${e(title)}</h2>${b('$close',icon('x',22),'ico','',`aria-label="${t('關閉','Close')}"`)}</div><div class="box-inner">${content}</div>`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  if(focus)$(focus,dialog)?.focus()
 }
 function tabs(short){
  if(assigned)return '<span class="chip">'+e(activity.tasks[idx()].topic[lang])+'</span>'
  return `<div class="seg">${activity.tasks.map((q,i)=>b('$task',e(short?.[i]??q.topic[lang]),'',i,on(idx()===i))).join('')}</div>`
 }
 const desk=studio({$,b,e,on,off,t,en,art,icon,get,idx,set,render,show,say,close,dialog,area,app,asset,tabs,assigned,
  peek:i=>project.get(codes[i]),useTask(i,state){
   if(assigned||!codes[i])return false
   if(!project.set(codes[i],state)&&JSON.stringify(project.get(codes[i]))!==JSON.stringify(state)){
    alert(t('未能開啟試答。請檢查工作區大小。原有作答已保留。','Could not open the trial. Check workspace size. Your response is unchanged.'))
    return false
   }
   switchTo(i)
   return true
  },
  switchTo,download,exercise:saveExercise,print:printPage,save,open:openFile,reset,rev:project.revision,dirty:project.dirty,
  still:(v,n)=>v===project.revision()&&n===idx()})
 function render(){
  const active=document.activeElement
  const remember=area.contains(active)&&active?.dataset.a?[active.dataset.a,active.dataset.v]:null
  const positions=[...area.querySelectorAll('[data-scroll]')].map(m=>[m.dataset.scroll,m.scrollTop,m.scrollLeft])
  epoch++;desk.before?.()
  area.innerHTML=desk.render(get(),idx())
  for(const m of area.querySelectorAll('[data-scroll]')){
    const p=positions.find(a=>a[0]===m.dataset.scroll)
    if(p){m.scrollTop=p[1];m.scrollLeft=p[2]}
  }
  desk.mount?.(get(),idx())
  if(remember)Array.from(area.querySelectorAll('button[data-a]')).find(el=>el.dataset.a===remember[0]&&el.dataset.v===remember[1])?.focus({preventScroll:true})
  if(tour>=0)place()
 }
 function set(s,redraw=true){
  const changed=project.set(code,s)
  if(!changed&&JSON.stringify(get())!==JSON.stringify(s)){say(t('未能套用，請檢查格式和檔案大小。','Check the format and file size.'));return false}
  if(redraw)render()
  if(changed)status()
  return true
 }
 function route(newCode,type){
  close();stopTour()
  if(!assigned&&codes.includes(newCode)){
   code=newCode
   try{history.replaceState(null,'','#'+code)}catch{}
  }
  desk.enter?.(idx(),type);render();status()
 }
 function switchTo(i){if(!assigned&&codes[i]&&codes[i]!==code)route(codes[i],'task')}
 function reset(){
  const fresh=initial(idx(),lang,new URLSearchParams(location.search).get('source'))
  if(JSON.stringify(fresh)!==JSON.stringify(get())&&!confirm(w('clearTask')))return
  close();desk.enter?.(idx(),'reset');set(fresh)
 }
 function save(){
  close();stopTour()
  const r=project.request()
  download(source.slug+'-'+code+'.dd365',r.text,'application/octet-stream')
  status(()=>{if(!r.confirm())return false;status();say(w('saved'));return true})
 }
 function saveExercise(purpose,s){
  const text=project.packet(code,purpose,s)
  download(source.slug+'-'+code+'-'+purpose+'.dd365',text,'application/octet-stream')
  say(t('請在下載項目核對單份作品。整個工作區仍須另行儲存。','Check the downloaded task. The full workspace can be saved separately.'))
 }
 let fileID=0,stamp=0
 function openFile(){fileID++;stamp=project.revision();file.click()}
 file.addEventListener('change',async()=>{
  const f=file.files?.[0],rev=stamp,token=++fileID
  file.value=''
  if(!f)return
  try{
   if(f.size>limit)throw Error()
   const data=await f.text()
   if(token!==fileID||rev!==project.revision())return alert(w('changes'))
   if(desk.receive){
    const packet=project.exercise(data)
    if(packet){
     if(assigned&&packet.code!==code)return alert(t('這是另一道題目的檔案，請在相應的題目開啟。','Open this file in its matching task.'))
     if(!confirm(t('只換入 '+packet.code+' 這份稿件，其他稿件會保留。這份稿件尚未儲存的修改將被取代。','Replace only '+packet.code+', including unsaved edits in that draft? Other drafts stay intact.')))return
     if(!project.applyExercise(packet,rev))return alert(w('changes'))
     route(packet.code,'exercise');desk.receive(packet.purpose);render();say(w('restored'));return
    }
   }
   project.read(data)
   if(project.dirty()&&!confirm(w('replace')))return
   if(!project.open(data,rev))return alert(w('changes'))
   const pick=codes.find(c=>f.name.includes('-'+c+'.')||f.name.includes('-'+c+' ')||f.name.includes('-'+c+'-'))
   route(pick||code,'open');say(w('restored'))
  }catch{alert(w('invalid'))}
 })
 // Remove the temporary print DOM once the browser returns from a print dialog.
 window.addEventListener('afterprint',()=>$('#paper')?.replaceChildren())
 function printPage(html,css=''){
  const wrap=$('#paper')
  wrap.innerHTML='<style>@media print{'+css+'}</style>'+html
  requestAnimationFrame(async()=>{
   try{await Promise.all([...wrap.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));await document.fonts.ready;window.print()}
   catch{say(t('請使用瀏覽器列印功能。','Use your browser’s Print command.'))}
  })
 }
 const coach=document.createElement('aside')
 coach.className='coach';coach.setAttribute('aria-live','polite');coach.hidden=true;app.append(coach)
 let marked=null,tour=-1,placing=0
 function stopTour(){
  tour=-1;coach.hidden=true
  marked?.classList.remove('focus-guide');marked=null
  cancelAnimationFrame(placing)
 }
 function place(scroll=false){
  cancelAnimationFrame(placing)
  const list=desk.steps(),step=list[tour]
  if(!step)return stopTour()
  if($('h3',coach)?.textContent!==step[1]||$('p',coach)?.textContent!==step[2]||coach.dataset.count!==String(list.length))return guide(tour)
  marked?.classList.remove('focus-guide')
  marked=Array.from(area.querySelectorAll(step[0])).find(x=>!x.disabled&&x.getClientRects().length)
  if(!marked)return stopTour()
  marked.classList.add('focus-guide')
  if(scroll&&marked)marked.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
  const r=marked?.getBoundingClientRect()
  coach.classList.toggle('tip-top',!!r&&r.top+r.height*.5>innerHeight*.52)
  coach.classList.toggle('tip-left',!!r&&r.left+r.width*.5>innerWidth*.6)
 }
 function guide(v=0){
  if(dialog.open)close()
  const list=desk.steps()
  if(!list[v])return stopTour()
  tour=v
  const [,name,instruction]=list[v]
  coach.innerHTML=`<div class="row"><small class="label">${t('操作教學','Walkthrough')}　${v+1} / ${list.length}</small>${b('$end',icon('x'),'ico push','',`aria-label="${t('結束教學','End guide')}"`)}</div><h3>${e(name)}</h3><p>${e(instruction)}</p><div class="row">${v?b('$prev',t('上一步','Back'),'flat'):''}${b('$next',v+1===list.length?t('開始使用','Finish'):t('下一步','Next')+icon('arrow'),'primary push')}</div>`
  coach.dataset.count=String(list.length)
  coach.hidden=false;place(true)
 }
 function execute(op){
  if(op==='undo'||op==='redo'){const next=project[op]();if(next)route(next,op)}
  else if(op==='save')save()
  else if(op==='open')openFile()
  else if(op==='reset')reset()
  else if(op==='guide')guide()
 }
 app.addEventListener('click',ev=>{
  const el=ev.target.closest?.('[data-a],[data-w]')
  if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')return
  if(el.dataset.w)return execute(el.dataset.w)
  const op=el.dataset.a,v=el.dataset.v??''
  if(op.startsWith('$')){
   if(op==='$task')switchTo(+v)
   if(op==='$close')close()
   if(op==='$next')guide(tour+1)
   if(op==='$prev')guide(tour-1)
   if(op==='$end')stopTour()
   if(op==='$guide')guide()
   if(op==='$save')save()
   if(op==='$reset')reset()
   if(op==='$open')openFile()
   return
  }
  try{
   const res=desk.action?.(op,v,el,ev)
   if(dialog.open&&tour>=0)stopTour()
   res?.catch?.(report)
  }catch(err){report(err)}
 })
 function report(err){console.error(err);say(t('操作未完成，原有作品仍在。','This action could not finish. Your work is still here.'))}
 for(const type of ['input','change','keydown','pointerdown','pointermove','pointerup','pointercancel','dragover','drop','focusout']){
  app.addEventListener(type,ev=>{if(desk[type]){try{desk[type](ev.target,ev)?.catch?.(report)}catch(err){report(err)}}})
 }
 window.addEventListener('hashchange',()=>{if(!assigned&&requested()!==code)route(requested(),'task')})
 document.addEventListener('keydown',ev=>{
  if(ev.defaultPrevented||ev.isComposing||ev.repeat||ev.target.closest?.('input,textarea,select,[contenteditable=true]'))return
  if(ev.key==='Escape'&&tour>=0&&!dialog.open){ev.preventDefault();stopTour()}
  if(!dialog.open&&(ev.metaKey||ev.ctrlKey)&&!ev.altKey&&['z','y'].includes(ev.key.toLowerCase())){
   ev.preventDefault();execute(ev.shiftKey||ev.key.toLowerCase()==='y'?'redo':'undo')
  }
 })
 window.addEventListener('resize',()=>{if(tour>=0)place()})
 const teach=()=>t('操作教學','Tutorial')
 const translate=next=>{
   if(lang!==next){lang=next;close();stopTour();render()}
   for(const el of head.querySelectorAll('[data-w]'))el.textContent=el.dataset.w==='guide'?teach():w(el.dataset.w)
 }
 translate(lang);render();status()
 if(new URLSearchParams(location.search).get('tour')==='1'&&!assigned&&!location.search.includes('prepare='))setTimeout(guide,80)
 return {head:'#app > header',nav:[],undo:'undo',redo:'redo',save:'save',open:'open',guide:'guide',reset:'reset',guideTitle:teach,
   currentCode:()=>code,reading:()=>desk.reading?.(get(),idx())||'',language:translate}
}
