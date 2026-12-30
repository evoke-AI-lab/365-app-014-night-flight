// One process, volatile rooms only. No database, disk writes, or identity sent to clients.
// Views are constructed from allow-lists. Never serialise the private room object.
import {randomBytes,randomInt} from 'node:crypto'
import {valid,issues,clues} from '../lesson/profile.mjs'

export const lifetime=2*60*60*1000
export const limits={rooms:24,people:40,perWriter:5,paper:20}
const guid=()=>randomBytes(24).toString('base64url')
const serial=()=>randomBytes(7).toString('hex').toUpperCase()
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
const check=(ok,code='invalid')=>{if(!ok)throw new RoomError(code)}
export class RoomError extends Error{}
const clean=x=>x.normalize('NFKC').trim().toLocaleLowerCase('en')
const stem=q=>clean(q.stem).replace(/\s+/gu,'')
const intersects=(a,b)=>a.some(x=>b.includes(x))
const teacherOnly=new Set(['select','random','admit','start','lock','reveal','next','finish','restart','close','remove'])
const studentOnly=new Set(['submit','answer'])
const label=x=>typeof x==='string'&&x.trim().length>0&&!/[\p{C}<>]/u.test(x)
const number=()=>String(randomInt(100000,1000000))
const publicQuestion=({type,points,stem,options},key)=>({type,points,stem,options,...(key?{key}:{})})
const isEqual=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x))
const total=(a,prop)=>a.reduce((n,row)=>n+row[prop],0)
const percentage=(n,d)=>!d?null:Math.round(1000*n/d)/10
const active=r=>['playing','locked','reveal'].includes(r.phase)
const bank=r=>[...r.members.values()].flatMap(m=>m.bank)
function selected(r,ids){
 const map=new Map(bank(r).map(q=>[q.id,q]))
 check(Array.isArray(ids)&&ids.length<=limits.paper&&ids.every(id=>map.has(id)),'review')
 const choices=ids.map(id=>map.get(id))
 check(new Set(choices.map(row=>stem(row.q))).size===ids.length,'duplicate')
 return choices
}
function submit(r,m,b){
 check(r.phase==='write'&&r.accepting,'paused')
 check(b.version===m.version,'stale')
 check(Array.isArray(b.items)&&integer(b.items.length,1,limits.perWriter),'quantity')
 const p={id:serial(),title:'Class',author:'TEAM',subject:'Class',context:'',minutes:10,items:b.items}
 check(valid({paper:p},0)&&!issues(p).length,'incomplete')
 check(!clues(p).length,'clue')
 const prior=m.bank.map(q=>q.id)
 const ids=r.selected.filter(id=>!prior.includes(id))
 if(ids.length!==r.selected.length){r.selected=ids;r.paperId=serial()}
 m.bank=structuredClone(p.items).map((q,i)=>({q,id:serial(),writer:m.id,alias:m.alias,n:i+1}))
 m.version++
}
function play(r,now){
 r.index++;r.phase='playing';r.deadline=now+r.seconds*1000;r.turn=serial()
}
function answer(r,m,b){
 check(r.phase==='playing'&&b.turn===r.turn,'locked')
 check(!m.answers[r.index],'already')
 const q=r.game[r.index].q,v=b.picks
 check(Array.isArray(v)&&v.length>0&&v.length<=q.options.length&&new Set(v).size===v.length)
 check(q.type==='many'||v.length===1)
 check(v.every(i=>integer(i,0,q.options.length-1)))
 m.answers[r.index]=[...v].sort((a,b)=>a-b)
}
function grade(row,m,i){
 const own=row.writer===m.id,picks=m.answers[i]||[],correct=isEqual(row.q.key,picks)
 return {picks,own,correct,earned:!own&&correct?row.q.points:0,total:own?0:row.q.points}
}
function reportCard(r,m,details=true){
 const items=r.game.map((row,i)=>({...grade(row,m,i),...(details?{question:publicQuestion(row.q,row.q.key)}:{})}))
 const earned=total(items,'earned'),max=total(items,'total')
 return {alias:m.alias,earned,total:max,pct:percentage(earned,max),missed:items.filter(v=>!v.own&&!v.picks.length).length,
  practice:items.filter(v=>v.own).length,...(details?{items}:{})}
}
function classReport(r){
 const members=[...r.members.values()]
 const players=members.map(m=>reportCard(r,m,false))
 const items=r.game.map((row,i)=>{
  const all=members.filter(m=>m.id!==row.writer).map(m=>grade(row,m,i))
  const eligible=all.length,answered=all.filter(x=>x.picks.length).length,correct=all.filter(x=>x.correct).length
  return {id:row.id,eligible,answered,correct,missed:eligible-answered,pct:percentage(correct,eligible),
   choices:row.q.options.map((_,n)=>all.filter(x=>x.picks.includes(n)).length)}
 })
 const rated=players.filter(x=>x.pct!==null)
 for(const player of players)player.rank=player.pct===null?null:1+rated.filter(x=>x.pct>player.pct).length
 return {players,items,ranked:rated.length,average:rated.length?Math.round(10*total(rated,'pct')/rated.length)/10:null}
}
function view(r,role,m,now){
 const players=[...r.members.values()]
 const v={code:r.code,title:r.title,phase:r.phase,revision:r.revision,expires:r.expires,now,
  accepting:r.accepting,people:players.length,writers:players.filter(x=>x.bank.length).length,
  count:players.reduce((n,x)=>n+x.bank.length,0)}
 if(role!=='student')v.address=r.address
 if(role==='teacher'){
  v.players=players.map(p=>({id:p.id,alias:p.alias,count:p.bank.length,online:now-p.seen<18000}))
  v.bank=bank(r);v.selected=r.selected;v.paperId=r.paperId;v.seconds=r.seconds
 }
 if(m)v.mine={alias:m.alias,version:m.version,items:m.bank.map(z=>z.q)}
 if(active(r)){
  const row=r.game[r.index],show=r.phase==='reveal'
  v.round={turn:r.turn,index:r.index,total:r.game.length,deadline:r.deadline,seconds:r.seconds,
   answered:players.filter(p=>p.answers[r.index]).length,
   question:publicQuestion(row.q,show?row.q.key:null)}
  if(m){
   v.round.picks=m.answers[r.index]||[];v.round.own=row.writer===m.id
   if(show)v.round.mark=grade(row,m,r.index)
  }
  if(show)v.round.stats=classReport(r).items[r.index]
 }
 if(r.phase==='reveal'||r.phase==='done'){
  const shown=classReport(r).items.slice(0,r.index+1)
  v.challenge={correct:total(shown,'correct'),eligible:total(shown,'eligible')}
 }
 if(r.phase==='done'){
  const summary=classReport(r)
  if(m){
   const position=summary.players.find(p=>p.alias===m.alias)
   v.card={...reportCard(r,m),rank:position.rank,ranked:summary.ranked}
  }else{
   v.report=role==='teacher'?summary:{average:summary.average,items:summary.items.map(({id,...item})=>item)}
  }
 }
 return structuredClone(v)
}
export function classrooms({now=Date.now,onEnd=()=>{},limit=limits.rooms}={}){
 const rooms=new Map()
 function end(r){
  rooms.delete(r.code);r.members.clear();r.game=[];r.selected=[];onEnd(r.code)
 }
 const sweep=()=>{for(const r of rooms.values())if(now()>=r.expires)end(r)}
 const clear=()=>{for(const r of rooms.values())end(r)}
 function call(a,b){
  sweep()
  check(b&&typeof b==='object'&&typeof b.op==='string')
  const {op}=b,t=now(),role=a.role,account=a.account||'',schools=a.schools||[]
  check(['student','teacher','display'].includes(role),'forbidden')
  if(role==='teacher')check(a.mayOpen,'forbidden')
  const managed=a.managed===true
  if(managed)check(account&&schools.length,'forbidden')
  const hostOf=r=>managed?r.account===account:r.host===a.token
  const studentIn=r=>managed?[...r.members.values()].find(p=>p.account===account):r.members.get(a.token)
  if(op==='create'){
   check(role==='teacher','forbidden')
   if(managed)check(schools.length===1,'school')
   check(rooms.size<limit,'capacity')
   check(label(b.title)&&b.title.trim().length<=40,'title')
   check(![...rooms.values()].some(r=>r.host===a.token||account&&r.account===account),'active')
   let code=number()
   while(rooms.has(code))code=number()
   const r={code,title:b.title.trim(),address:b.address,phase:'write',expires:t+lifetime,revision:1,accepting:true,
    host:guid(),account,schools,selected:[],paperId:serial(),game:[],members:new Map(),seconds:20}
   rooms.set(code,r)
   return {data:view(r,'teacher',null,t),token:r.host}
  }
  const r=b.code?rooms.get(b.code):[...rooms.values()].find(z=>role==='teacher'?hostOf(z):role==='student'&&studentIn(z))
  check(r,'missing')
  check(!r.schools.length||intersects(r.schools,schools),'forbidden')
  let m,token
  if(role==='teacher')check(hostOf(r)&&r.account===account,'forbidden')
  if(role==='student'){
   m=studentIn(r)
   if(op==='join'&&m&&b.alias!==m.alias)throw new RoomError('different')
   if(op==='join'&&!m){
    check(r.phase==='write'&&r.accepting,'paused')
    check(r.members.size<limits.people,'capacity')
    const alias=typeof b.alias==='string'?b.alias.trim().normalize('NFKC'):''
    check(/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ·._-]{0,15}$/u.test(alias),'alias')
    const others=[...r.members.values()]
    check(!others.some(p=>clean(p.alias)===clean(alias)||account&&p.account===account),'taken')
    token=guid()
    m={id:serial(),alias,version:0,account,bank:[],answers:[],seen:t}
    r.members.set(token,m);r.revision++
   }
   check(m&&m.account===account,'rejoin')
   m.seen=t
  }
  if(role==='display')check(op==='state','forbidden')
  if(teacherOnly.has(op))check(role==='teacher','forbidden')
  if(studentOnly.has(op)||op==='join')check(role==='student','forbidden')
  if(r.phase==='playing'&&t>=r.deadline){r.phase='locked';r.revision++}
  if(op==='state'||op==='join'){
   if(op==='state'&&b.revision===r.revision){
    const online=role==='teacher'?[...r.members.values()].filter(p=>t-p.seen<18000).map(p=>p.id):undefined
    return {data:{now:t,same:true,...(online?{online}:{})}}
   }
   return {data:view(r,role,m,t),token}
  }
  if(op==='close'){end(r);return {data:{closed:true},drop:true}}
  if(op==='submit')submit(r,m,b)
  else if(op==='answer')answer(r,m,b)
  else if(op==='select'||op==='random'){
   check(r.phase==='write','paused')
   if(op==='random'){
    const pool=[...new Map(bank(r).filter(o=>!b.quick||o.q.type!=='short').map(o=>[stem(o.q),o])).values()]
    check(integer(b.count,1,Math.min(pool.length,limits.paper)),'quantity')
    r.selected=Array.from({length:b.count},()=>pool.splice(randomInt(pool.length),1)[0].id)
   }else r.selected=selected(r,b.ids).map(o=>o.id)
   r.paperId=serial()
  }else if(op==='admit'){
   check(r.phase==='write'&&typeof b.accepting==='boolean')
   r.accepting=b.accepting
  }else if(op==='remove'){
   check(r.phase==='write')
   const found=[...r.members].find(([,p])=>p.id===b.id)
   check(found)
   const [secret,p]=found,prior=p.bank.map(o=>o.id)
   r.selected=r.selected.filter(id=>!prior.includes(id));r.paperId=serial();r.members.delete(secret)
  }else if(op==='start'){
   check(r.phase==='write'&&r.members.size>0&&[10,15,20,30,45,60].includes(b.seconds))
   if(b.paperId!==undefined)check(b.paperId===r.paperId,'review')
   const game=selected(r,r.selected).filter(o=>o.q.type!=='short')
   check(game.length,'noquick')
   r.game=game;r.seconds=b.seconds;r.index=-1;r.accepting=false
   for(const p of r.members.values())p.answers=[]
   play(r,t)
  }else if(op==='lock'){
   check(r.phase==='playing','locked');r.phase='locked'
  }else if(op==='reveal'){
   check(r.phase==='locked','locked');r.phase='reveal'
  }else if(op==='next'||op==='finish'){
   check(r.phase==='reveal','locked')
   if(op==='finish'){check(r.index+1===r.game.length);r.phase='done'}
   else{check(r.index+1<r.game.length);play(r,t)}
  }else if(op==='restart'){
   check(r.phase==='done','paused');r.phase='write';r.accepting=true;r.game=[]
   for(const p of r.members.values())p.answers=[]
  }else throw new RoomError('invalid')
  r.revision++
  return {data:view(r,role,m,t)}
 }
 return {call,sweep,clear,size:()=>{sweep();return rooms.size}}
}
