import {question,issues} from './profile.mjs'

export const canFill=q=>!!q&&q.type==='one'&&q.points===1&&!q.stem.trim()&&!q.topic.trim()&&!q.reason.trim()&&
 !q.key.length&&q.options.length===2&&!q.options.some(Boolean)
export const untouched=p=>!p.title&&!p.author&&!p.context&&!p.subject&&!p.figure&&p.minutes===10&&p.items.length===1&&canFill(p.items[0])
export function turnItem(index,step,count){
 const target=index+step
 return Number.isInteger(index)&&index>=0&&index<count&&(step===-1||step===1)&&target>=0&&target<count?target:index
}
export function changeKind(q,type,en=false){
 const choices=t=>['one','many'].includes(t)
 const next={...q,type,key:[...q.key],options:[...q.options]}
 if(choices(q.type)&&choices(type)){
  if(type==='many'&&next.options.length<3)next.options.push('')
  if(type==='one'&&next.key.length>1)next.key=[]
 }else if(type!==q.type){
  next.key=[]
  next.options=question(type,en).options
 }
 return next
}
const mark=k=>k==='reason'
const publicIssue=k=>!mark(k)&&k!=='key'&&k!=='many'
export function progressFor(p,i){
 const all=issues(p)
 const missing=new Set(all.map(([n])=>n).filter(n=>n>=0))
 const fields=all.filter(([n])=>n===i).map(([,k])=>k)
 const first=fields.find(k=>!mark(k))||fields[0]||''
 const part=i<0?'cover':!first?'done':mark(first)?'mark':'write'
 return {part,first,all,missing,ready:p.items.length-missing.size,
  playable:i>=0&&!fields.some(publicIssue)}
}
export function targetField(q,key){
 if(key==='empty'||key==='repeat'){
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s/gu,'')
  const options=q.options.map(norm)
  const n=options.findIndex((s,j)=>key==='empty'?!s:options.indexOf(s)<j)
  return '[data-text=option][data-idx="'+Math.max(0,n)+'"]'
 }
 if(key==='many'||key==='key')return '[data-a=key]'
 return '[data-text='+(key==='duplicate'?'stem':key)+']'
}
