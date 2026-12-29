import {integer,exact} from './work.mjs'
import {validFigure} from './figure.mjs'
import plates from './plates.json' with {type:'json'}
import {plan} from './inquiry.mjs'
import {material} from './materials.mjs'
import {sample} from './examples.mjs'
export {sample}
export const maxItems=20, maxPapers=60, maxReplies=80, maxTotal=800
export const kinds=['one','many','bool','short']
const str=(x,n)=>typeof x==='string'&&x.length<=n&&!/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(x)
const arr=(x,a,b)=>Array.isArray(x)&&integer(x.length,a,b)
const idOK=x=>str(x,20)&&/^[A-Z0-9]{8,20}$/.test(x)
export const codeOK=x=>str(x,12)&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,11}$/.test(x)
export const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(7)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()
export const points=p=>p.items.reduce((v,q)=>v+q.points,0)
export const letter=n=>String.fromCharCode(65+n)
export const label=x=>x.map(letter).join(' · ')
export const question=(type='one',en=false)=>({
 type,points:1,stem:'',options:type==='short'?[]:type==='bool'?(en?['True','False']:['正確','不正確']):type==='one'?['','']:['','','',''],topic:'',key:[],reason:''
})
export const empty=()=>({id:uid(),author:'',title:'',subject:'',context:'',minutes:10,items:[question()]})
export function inquiry(id,en=false){
 const source=plan(id,en)
 if(!source)return null
 const {title,subject,context,prompts}=source
 return {...empty(),title,subject,context,
  items:['one','many','short'].map((type,i)=>({...question(type,en),topic:prompts[i][0],points:[2,3,5][i]}))}
}
export const strip=p=>({id:p.id,author:p.author,title:p.title,subject:p.subject,minutes:p.minutes,context:p.context,...(p.figure?{figure:{jpeg:p.figure.jpeg,caption:p.figure.caption}}:{}),items:p.items.map(({type,points,stem,options})=>({type,points,stem,options:[...options]}))})
const subset=(a,n)=>arr(a,0,n)&&new Set(a).size===a.length&&a.every(x=>integer(x,0,n-1))
const choicesOK=(a,q)=>subset(a,q.options.length)&&(q.type==='many'||a.length<=1)
function structure(p,full){
 const head=['id','author','title','subject','minutes','context','items']
 if(!(exact(p,head)||exact(p,[...head,'figure'])&&validFigure(p.figure))||!idOK(p.id)||!str(p.author,12)||!str(p.subject,40)||!str(p.title,72)||!str(p.context,750)||!integer(p.minutes,1,180)||!arr(p.items,1,maxItems))return false
 const keys=full?['type','points','stem','options','topic','key','reason']:['type','points','stem','options']
 return p.items.every(q=>!!exact(q,keys)&&str(q.stem,400)&&kinds.includes(q.type)&&integer(q.points,1,20)&&
  (q.type==='short'?arr(q.options,0,0):q.type==='bool'?arr(q.options,2,2):arr(q.options,q.type==='many'?3:2,6))&&
  q.options.every(o=>str(o,125))&&(!full||(str(q.topic,40)&&choicesOK(q.key,q)&&str(q.reason,350))))
}
const clean=x=>x.normalize('NFKC').toLowerCase().replace(/\s/gu,'')
export function issues(p,full=true){
 const out=[]
 if(!p.title.trim())out.push([-1,'title'])
 if(!p.subject.trim())out.push([-1,'subject'])
 if(!codeOK(p.author))out.push([-1,'author'])
 const seen=new Set()
 p.items.forEach((q,i)=>{
  const add=k=>out.push([i,k])
  if(!q.stem.trim())add('stem')
  else if(seen.has(clean(q.stem)))add('duplicate')
  seen.add(clean(q.stem))
  if(q.options.some(o=>!o.trim()))add('empty')
  else if(new Set(q.options.map(clean)).size!==q.options.length)add('repeat')
  if(full){
   if(q.type==='many'&&(q.key.length<2||q.key.length===q.options.length))add('many')
   if(['one','bool'].includes(q.type)&&q.key.length!==1)add('key')
   if(q.type==='short'&&!q.reason.trim())add('reason')
  }
 })
 return out
}
const ready=(p,full)=>structure(p,full)&&!issues(p,full).length
// Flag likely copy-and-paste mistakes in public text. Never transfer a
// matching reason, answer or hint to the student preview or the quiz file.
export function clues(p){
 const guides=p.items.map(q=>clean(q.reason)).filter(s=>s.length>=8)
 const label=/(?:正確答案|參考答案|答案)\s*(?::|是\s*(?:[a-f0-9甲乙丙丁]|正確|不正確))|\b(?:answer(?:\s+key)?|solution)\s*:\s*\S/iu
 const suspect=text=>label.test(text.normalize('NFKC'))||guides.some(s=>clean(text).includes(s))
 const rows=[[p.title,p.subject,p.context,p.figure?.caption||''],...p.items.map(q=>[q.stem,...q.options])]
 return rows.flatMap((row,i)=>row.some(suspect)?[i-1]:[])
}
export const start=form=>({form,reply:{id:form.id,code:'',answers:form.items.map(q=>q.type==='short'?'':[]),flag:0,note:''}})
export function rehearsal(p,existing){
 if(!ready(p,true))throw Error('Incomplete paper')
 const form=strip(p)
 if(JSON.stringify(existing.form)===JSON.stringify(form))return {action:'continue',state:existing}
 const r=existing.reply
 const used=r.code||r.flag||r.note||r.answers.some(filled)
 return {action:used?'replace':'start',state:start(form)}
}
export const correct=(p,code)=>({id:p.id,code,answers:p.items.map(q=>q.type==='short'?q.reason:[...q.key]),flag:0,note:''})
function answerShape(r,final){
 return !!exact(r,['id','code','answers','flag','note'])&&idOK(r.id)&&
  (final?codeOK(r.code):str(r.code,12))&&str(r.note,240)&&arr(r.answers,1,maxItems)&&integer(r.flag,0,r.answers.length)&&
  r.answers.every(a=>str(a,500)||subset(a,6))
}
export const filled=a=>typeof a==='string'?!!a.trim():a.length>0
export function matches(form,r,final=true){
 return answerShape(r,final)&&form.id===r.id&&form.items.length===r.answers.length&&
  r.answers.every((a,i)=>form.items[i].type==='short'?str(a,500):choicesOK(a,form.items[i]))&&
  (!final||r.answers.every(filled))
}
function checked(kind,payload){
 const ok=kind==='answer'?answerShape(payload,true)&&payload.answers.every(filled):kind==='key'||kind==='quiz'?ready(payload,kind==='key'):false
 if(!ok)throw Error('Invalid packet')
 return {format:'DD365-Paper',version:1,kind,payload}
}
export function packet(kind,data){
 return JSON.stringify(checked(kind,kind==='quiz'?strip(data):data))
}
export function read(text){
 if(typeof text!=='string'||text.length>165000)throw Error('Invalid size')
 const x=JSON.parse(text)
 if(!exact(x,['format','version','kind','payload'])||x.format!=='DD365-Paper'||x.version!==1)throw Error('Invalid format')
 return checked(x.kind,x.payload)
}
function submission(p,r){
 return {reply:r,scores:p.items.map(()=>-1)}
}
// Paper responses follow the same matching and uniqueness rules as imports.
// The draft remains private until the teacher explicitly records the return.
export function recordPaper(x){
 const r=x.draft
 if(!r||!matches(x.paper,r))return 'invalid'
 if(x.attempts.some(y=>y.reply.code.toUpperCase()===r.code.toUpperCase()))return 'duplicate'
 if(x.attempts.length>=maxReplies)return 'capacity'
 x.attempts.push(submission(x.paper,r))
 delete x.draft
 return 'ok'
}
function entry(paper){
 return {paper,attempts:[],rubric:[-1,-1,-1,-1],comment:''}
}
// An optional, local teacher overlay. Keep the author's original key intact.
// Never accept a new key or a note from a peer's quiz or response file.
const sameSet=(a,b)=>a.length===b.length&&a.every(n=>b.includes(n))
export function decisionOK(d,p){
 if(!exact(d,['k','key','reason'])||!integer(d.k,0,p.items.length-1)||!str(d.reason,220)||!d.reason.trim())return false
 if(d.key===null)return true
 const q=p.items[d.k]
 if(q.type==='short'||!choicesOK(d.key,q))return false
 return (q.type==='many'?d.key.length>=2&&d.key.length<q.options.length:d.key.length===1)&&!sameSet(q.key,d.key)
}
function validEntry(x){
 const base=['paper','attempts','rubric','comment']
 if(!x||typeof x!=='object')return false
 if(Object.hasOwn(x,'draft'))base.push('draft')
 if((!exact(x,base)&&!exact(x,[...base,'decisions']))||!ready(x.paper,true)||!str(x.comment,500)||
  (Object.hasOwn(x,'draft')&&!matches(x.paper,x.draft,false))||
  !arr(x.rubric,4,4)||!x.rubric.every(v=>integer(v,-1,3))||!arr(x.attempts,0,maxReplies))return false
 if(Object.hasOwn(x,'decisions')){
  const ds=x.decisions
  if(!arr(ds,0,x.paper.items.length)||!ds.every(d=>decisionOK(d,x.paper))||new Set(ds.map(d=>d.k)).size!==ds.length)return false
 }
 const seen=new Set()
 return x.attempts.every(a=>{
  const advised=a!=null&&Object.hasOwn(a,'advice')
  if(!exact(a,advised?['reply','scores','advice']:['reply','scores'])||(advised&&!str(a.advice,240))||
   !matches(x.paper,a.reply)||!arr(a.scores,x.paper.items.length,x.paper.items.length))return false
  const code=a.reply.code.toUpperCase()
  if(seen.has(code))return false
  seen.add(code)
  return a.scores.every((n,i)=>integer(n,-1,x.paper.items[i].type==='short'?x.paper.items[i].points:-1))
 })
}
const countList=L=>L.reduce((s,x)=>s+x.attempts.length,0)
const listOK=L=>arr(L,0,maxPapers)&&L.every(validEntry)&&new Set(L.map(x=>x.paper.id)).size===L.length&&countList(L)<=maxTotal
export function valid(s,i){
 if(i===0)return !!exact(s,['paper'])&&structure(s.paper,true)
 if(i===1)return !!exact(s,['form','reply'])&&ready(s.form,false)&&matches(s.form,s.reply,false)
 return i===2&&!!exact(s,['library','demo'])&&listOK(s.library)&&listOK(s.demo)&&!s.demo.some(x=>x.draft)
}
// Process keys first, even if the file picker sorted the answers before them.
// A repeated code can never silently overwrite a teacher's marks or earlier work.
export function collect(current,texts){
 const list=structuredClone(current)
 const counts={keys:0,replies:0,duplicate:0,conflict:0,invalid:0,unmatched:0,capacity:0}
 const errors=[]
 const fail=(i,why)=>{counts[why]++;errors.push({i,why})}
 const pending=[],incoming=new Map(),disputed=new Set()
 let num=countList(list)
 texts.forEach((txt,i)=>{
  let packet
  try{packet=read(txt)}catch{fail(i,'invalid');return}
  const {kind,payload:p}=packet
  if(kind==='answer'){pending.push([i,p]);return}
  if(kind!=='key'){fail(i,'invalid');return}
  const prior=incoming.get(p.id)
  const before=prior?.paper||list.find(x=>x.paper.id===p.id)?.paper
  if(before&&JSON.stringify(before)!==JSON.stringify(p))disputed.add(p.id)
  if(prior)prior.indices.push(i)
  else incoming.set(p.id,{paper:p,indices:[i],known:!!before})
 })
 // Do not trust the first of two conflicting keys just because it was
 // selected first. Leave existing marks intact and quarantine this batch.
 for(const [id,{paper,indices,known}] of incoming){
  if(disputed.has(id)){indices.forEach(i=>fail(i,'conflict'));continue}
  if(known){indices.forEach(i=>fail(i,'duplicate'));continue}
  if(list.length>=maxPapers){indices.forEach(i=>fail(i,'capacity'));continue}
  list.push(entry(paper));counts.keys++
  indices.slice(1).forEach(i=>fail(i,'duplicate'))
 }
 for(const [i,r] of pending){
  if(disputed.has(r.id)){fail(i,'conflict');continue}
  const x=list.find(x=>x.paper.id===r.id)
  if(!x){fail(i,'unmatched');continue}
  if(!matches(x.paper,r)){fail(i,'invalid');continue}
  if(x.attempts.some(y=>y.reply.code.toUpperCase()===r.code.toUpperCase())){fail(i,'duplicate');continue}
  if(x.attempts.length>=maxReplies||num>=maxTotal){fail(i,'capacity');continue}
  x.attempts.push(submission(x.paper,r));num++;counts.replies++
 }
 return {list,counts,errors}
}
export function seeded(id,en=false){
 const m=material(id,en)
 if(!m)return null
 const caption=({
  '010':['灣仔往尖沙咀的天星小輪單程票價（港元）','Wan Chai to Tsim Sha Tsui, Star Ferry single fares (HKD)'],
  '011':['校園報初稿 · 每日平均堆填的都市固體廢物（公噸）','Draft chart · average municipal solid waste to landfill (tonnes per day)'],
  '012':['甲、乙兩座模型小屋的接線圖（尚未取走燈泡 A）','Wiring in model houses X and Y before removing lamp A'],
  '013':['甲同學的《江雪》初稿 · 留意遠山上空的景物','First pupil’s scene for 江雪. Look above the distant hills.']
 })[id][+en]
 const figure={jpeg:plates[id==='010'&&en?'010en':id],caption}
 return {...empty(),title:m.title,subject:m.subject,context:m.context,figure,items:[{...question(m.type,en),topic:m.topic,points:m.type==='short'?4:2}]}
}
export function initial(i,lang='zh-HK',id=''){
 const en=lang==='en'
 if(i===0)return {paper:seeded(id,en)||empty()}
 if(i===1)return start(strip(sample(0,en)))
 const demo=[0,1].map(n=>{
  const p=sample(n,en),x=entry(p)
  for(let j=0;j<6;j++){
   const r=correct(p,'S0'+(j+1))
   if(j===1||j===3||(!n&&j===4)){r.answers[0]=[0];r.flag=1;r.note=n?(en?'Does the fare cover everyone?':'車費是否包括所有人？'):(en?'I mixed up the two ways of wiring the lamps.':'我把兩種接法混淆了。')}
   if(j===3||j===5)r.answers[1]=[0]
   if(!n&&j===2)r.answers[2]=[0]
   r.answers[3]=n?(j%2?(en?'A costs $32 but takes 31 minutes.':'甲線 32 元，但需 31 分鐘。'):(en?'Neither. A costs $32 and takes 31 min. B is $40 and takes 21 min.':'不能。甲線 32 元，需 31 分鐘。乙線 40 元，需 21 分鐘。')):(j%2?(en?'Change the wiring. Use identical lamps.':'改變接法，用相同燈泡。'):(en?'Change only the wiring. Keep the voltage and lamps the same so they cannot explain any difference.':'只改變接法。電壓和燈泡保持相同，避免影響亮度。'))
   const a=submission(p,r)
   if(j!==0||n)a.scores[3]=j%2?2:4
   x.attempts.push(a)
  }
  if(n){x.rubric=[3,3,2,3];x.comment=en?'Ask which small change would make the trip possible.':'可以追問只改變一個條件，怎樣才可成行。'}
  return x
 })
 return {demo,library:[]}
}

const avg=ns=>ns.length?Math.round(10*ns.reduce((sum,v)=>sum+v,0)/ns.length)/10:null
export function detail(x){
 const {paper:p,attempts:a,rubric}=x
 const decisions=p.items.map((q,k)=>x.decisions?.find(d=>d.k===k))
 const keys=p.items.map((q,k)=>decisions[k]?decisions[k].key:q.key)
 const total=p.items.reduce((s,q,i)=>s+(keys[i]===null?0:q.points),0)
 const quality=rubric.includes(-1)?null:rubric.reduce((u,v)=>u+v,0)
 const scores=a.map(({reply,scores})=>p.items.map((q,i)=>{
  if(keys[i]===null)return null
  if(q.type==='short')return scores[i]===-1?null:scores[i]
  return sameSet(keys[i],reply.answers[i])?q.points:0
 }))
 const totals=scores.map(row=>total===0||row.some((v,i)=>v===null&&keys[i]!==null)?null:row.reduce((u,v)=>u+(v??0),0))
 const items=p.items.map((q,i)=>{
  const done=scores.map(s=>s[i]).filter(n=>n!==null)
  return {graded:done.length,full:done.filter(n=>n===q.points).length,
   key:keys[i],voided:keys[i]===null,decision:decisions[i]||null,
   pct:avg(done.map(n=>100*n/q.points)),flags:a.filter(v=>v.reply.flag===i+1).length,
   hist:q.options.map((_,k)=>a.filter(v=>v.reply.answers[i].includes(k)).length)}
 })
 const complete=totals.filter(n=>n!==null)
 return {total,scores,totals,items,quality,complete:complete.length,pending:total?a.length-complete.length:0,voided:total?0:a.length,
  average:avg(complete.map(n=>n*100/total))}
}
// Project one response for the pupil. Only their own choices, the public
// paper and the reviewed marks may reach the renderer. No key or roster.
export function returnSheet(x,index){
 if(!integer(index,0,x.attempts.length-1))throw Error('Choose one response')
 const a=x.attempts[index],d=detail(x)
 const {id,title,subject,context,figure,items}=strip(x.paper)
 let pending=0
 const rows=items.map((item,k)=>{
  const score=d.scores[index][k]
  const status=d.items[k].voided?'withdrawn':score===null?'pending':'marked'
  if(status==='pending')pending++
  return {...item,response:structuredClone(a.reply.answers[k]),score,status}
 })
 return {id,title,subject,context,...(figure?{figure}:{}),code:a.reply.code,items:rows,
  total:d.total,earned:d.totals[index],pending,advice:a.advice||''}
}
// Missing labels are not a common learning objective. Keep these items
// in marks, discussion and pending queues, but outside labelled groups.
export const focusName=(q,en=false)=>q.topic.trim()||(en?'No focus specified':'未填考核重點')
export function focusNote(n,en=false){
 return en?n+' unlabelled '+(n===1?'item counts':'items count')+' towards scores but not focus groups.':
  n+' 題未填考核重點。這些題目照常計分，不合併統計重點。'
}
export function overview(list){
 const details=list.map(detail),people=new Map(),tags=new Map(),all=[],focus=[],queue=[]
 let pending=0,voided=0,untagged=0
 function person(raw){
  const code=raw.toUpperCase()
  if(!people.has(code))people.set(code,{code,designs:[],marks:[],pending:0,voided:0})
  return people.get(code)
 }
 for(const [i,x] of list.entries()){
  const {paper:p,attempts}=x
  const d=details[i]
  person(p.author).designs.push(i)
  pending+=d.pending;voided+=d.voided
  for(const [k,v] of attempts.entries()){
   const s=person(v.reply.code)
   if(!d.total)s.voided++
   else if(d.totals[k]===null)s.pending++
   else{const pct=100*d.totals[k]/d.total;s.marks.push({i,score:d.totals[k],total:d.total,pct});all.push(pct)}
  }
  d.items.forEach((j,k)=>{
   if(j.voided)return
   if(j.graded<attempts.length)queue.push({i,k,count:attempts.length-j.graded})
   if(j.flags||j.graded)focus.push({i,k,...j})
   const topic=p.items[k].topic.trim()
   if(!topic){untagged++;return}
   if(!tags.has(topic))tags.set(topic,{topic,count:0,pending:0,sum:0,total:0})
   const v=tags.get(topic)
   d.scores.forEach(row=>{
    if(row[k]===null)v.pending++
    else{v.count++;v.sum+=row[k];v.total+=p.items[k].points}
   })
  })
 }
 const contributors=[...people.values()].map(v=>({...v,average:avg(v.marks.map(m=>m.pct))})).sort((a,b)=>a.code.localeCompare(b.code))
 return {details,queue,untagged,unmarked:queue.reduce((sum,n)=>sum+n.count,0),total:countList(list),pending,voided,graded:all.length,average:avg(all),contributors,
 quality:avg(details.map(d=>d.quality).filter(n=>n!==null)),marked:details.filter(d=>d.quality!==null).length,
 students:contributors.filter(c=>c.marks.length||c.pending||c.voided),
 topics:[...tags.values()].map(v=>({...v,pct:v.total?Math.round(1000*v.sum/v.total)/10:null})),
 focus:focus.sort((a,b)=>b.flags-a.flags||(a.pct??101)-(b.pct??101))}
}
export function csv(rows){
 const cell=x=>{
  const s=String(x??'')
  return '"'+(/^[\s\u0000-\u001F\uFEFF]*[+\-=@＝＋－＠]/u.test(s)?"'":'')+s.replaceAll('"','""')+'"'
 }
 return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n'
}
export function reportCSV(list,en=false,type='papers'){
 const t=(z,a)=>en?a:z
 const summary=overview(list)
 const prefix=t(['試卷版本','試卷','出題代號'],['Version','Paper','Author'])
 if(type==='students')return csv([t(['作答代號','已評卷數','待評卷數','平均百分比','各試卷得分（版本及得分／滿分）','不計分卷數','出題版本及質素（滿分 12）'],['Code','Graded','Pending','Mean percent','Version and score / total','Voided papers','Authored version and quality /12']),
 ...summary.contributors.map(o=>[o.code,o.marks.length,o.pending,o.average,o.marks.map(r=>list[r.i].paper.id+' '+r.score+'/'+r.total).join(' | '),o.voided,o.designs.map(i=>list[i].paper.id+' '+(summary.details[i].quality??'—')+'/12').join(' | ')])])
 if(type==='items')return csv([[...prefix,...t(['題號','重點','題目','已評人次','全對人次','平均得分率','提問人次'],['Item','Focus','Stem','Graded','All correct','Mean percent','Flags']),'A','B','C','D','E','F',...t(['原答案','計分答案','教師覆核理由'],['Original key','Scoring key','Review reason'])],
 ...list.flatMap(({paper:p},i)=>summary.details[i].items.map((o,k)=>[p.id,p.title,p.author,k+1,focusName(p.items[k],en),p.items[k].stem,o.graded,o.full,o.pct,o.flags,...Array.from({length:6},(_,a)=>o.hist[a]??''),label(p.items[k].key)||t('人工評閱','Manual'),o.voided?t('撤題','Withdrawn'):label(o.key)||t('人工評閱','Manual'),o.decision?.reason||'']))])
 return csv([[...prefix,...t(['收卷','已評','待評','平均百分比','概念','題意','思考','評分','出題質素（12 分）','評語','不計分卷數','覆核題數'],['Returns','Graded','Pending','Mean percent','Accuracy','Clarity','Thinking','Mark guide','Quality /12','Feedback','Voided papers','Reviewed items'])],
 ...list.map(({paper:p,attempts,rubric,comment},i)=>{const d=summary.details[i];return [p.id,p.title,p.author,attempts.length,d.complete,d.pending,d.average,...rubric.map(n=>n<0?'':n),d.quality,comment,d.voided,d.items.filter(q=>q.decision).length]})])
}
