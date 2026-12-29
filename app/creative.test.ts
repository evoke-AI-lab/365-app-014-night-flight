import { expect, it } from 'vitest'
const model = '../lesson/profile.mjs'
const helpers = '../lesson/draft.mjs'

it('opens on a blank two-choice item and keeps complete examples and older projects usable', async () => {
 const { initial, question, valid, sample, issues, seeded } = await import(model)
 for(const locale of ['en','zh-HK']){
  const state=initial(0,locale)
  expect(valid(state,0)).toBe(true)
  expect(state.paper.items).toEqual([question('one')])
  expect(state.paper.items[0]).toMatchObject({stem:'',options:['',''],key:[]})
  expect(issues(state.paper)).toContainEqual([-1,'author'])
  for(const n of [0,1,2])expect(issues(sample(n,locale==='en'))).toEqual([])
  expect(initial(0,locale,'012').paper.context).toBe(seeded('012',locale==='en').context)
 }
})

it('preserves edits while switching questions and keeps first and last navigation bounded',async()=>{
 const {canFill,untouched}=await import(helpers)
 const {empty,question}=await import(model)
 const paper=empty()
 expect(untouched(paper)).toBe(true)
 for(const edit of [{stem:'My draft'},{key:[0]},{options:['my option','']},{topic:'x'},{reason:'private'},{points:2},question('short')]){
  expect(canFill({...paper.items[0],...edit})).toBe(false)
 }
 const {turnItem}=await import(helpers)
 expect(turnItem(0,-1,1)).toBe(0)
 expect(turnItem(0,1,1)).toBe(0)
 expect(turnItem(0,1,2)).toBe(1)
 expect(turnItem(1,-1,2)).toBe(0)
 expect(turnItem(19,1,20)).toBe(19)
 expect(turnItem(2,2,5)).toBe(2)
 expect(turnItem(-1,1,5)).toBe(-1)
})

it('points to the first missing part of a question before asking for cover details',async()=>{
 const { progressFor, targetField, changeKind }=await import(helpers)
 const {empty,valid,packet,strip}=await import(model)
 const p=empty(),q=p.items[0]
 expect(progressFor(p,0)).toMatchObject({part:'write',first:'stem',ready:0})
 q.stem='Which one is warmer?'
 expect(progressFor(p,0).first).toBe('empty')
 q.options=['4°C','4°C']
 expect(targetField(q,'repeat')).toContain('data-idx="1"')
 q.options[1]='8°C'
 expect(progressFor(p,0)).toMatchObject({first:'key',playable:true})
 q.key=[1]
 expect(progressFor(p,0)).toMatchObject({part:'done',first:'',ready:1})
 q.topic='Temperature'
 expect(progressFor(p,0)).toMatchObject({part:'done',ready:1})
 q.reason='The higher reading.'
 expect(progressFor(p,0)).toMatchObject({part:'done',ready:1})
 expect(()=>packet('key',p)).toThrow()
 p.author='Q1';p.title='Warm';p.subject='Science'
 expect(valid({paper:p},0)).toBe(true)
 expect(JSON.stringify(strip(p))).not.toContain(q.reason)
 const multi=changeKind(q,'many',true)
 expect(multi.options).toEqual(['4°C','8°C',''])
 expect(multi.key).toEqual([1])
 expect(q.options).toHaveLength(2)
 const short=changeKind(multi,'short',true)
 expect(short).toMatchObject({stem:q.stem,options:[],key:[],points:1})
 expect(changeKind(short,'one',true).options).toEqual(['',''])
})

it('adds a sentence starter without erasing a note, changing marks, or turning praise into a clarification flag',async()=>{
 const peer='../lesson/peer.mjs'
 const {starters,appendStarter,noteLimit}=await import(peer)
 const {sample,correct,packet,read,detail,collect}=await import(model)
 for(const en of [false,true]){
  const paper=sample(2,en),reply=correct(paper,'ZZ14')
  const before=structuredClone(reply)
  const comment=en?'The table helped.':'表格很有用。'
  for(const [id,,phrase] of starters(en)){
   const next=appendStarter(comment,id,en)
   expect(next).toBe(comment+'\n'+phrase)
   expect(appendStarter(next,id,en)).toBe(next)
   expect(appendStarter('x'.repeat(noteLimit-1),id,en)).toBeNull()
   expect(appendStarter('x'.repeat(noteLimit-phrase.length),id,en)).toBeNull()
  }
  const order=(r:unknown)=>[packet('key',paper),packet('answer',r)]
  const value=(r:unknown)=>detail(collect([],order(r)).list[0])
  const baseline=value(reply)
  reply.note=appendStarter(comment,'change',en)+(en?'using a larger typeface.':'放大字體。')
  expect(read(packet('answer',reply)).payload).toEqual({...before,note:reply.note})
  expect(value(reply)).toEqual(baseline)
  reply.flag=2
  expect(value(reply).items.map((q:{flags:number})=>q.flags)).toEqual([0,1,0])
  expect(value(reply).scores).toEqual(baseline.scores)
 }
})

it('keeps choice notes and all topic labels optional, without bypassing a key or a short-answer guide',async()=>{
 const {sample,packet,read,rehearsal,issues,valid,strip}=await import(model)
 const {progressFor,changeKind}=await import(helpers)
 for(const en of [false,true]){
  const p=sample(0,en)
  const old=structuredClone(p)
  expect(p.items.map((q:{type:string})=>q.type).sort()).toEqual(['bool','many','one','short'])
  for(const [i,q] of p.items.entries()){
   q.topic=i%2?'  \t ':'';q.reason=q.type==='short'?q.reason:i%2?'　  ':''
   expect(progressFor(p,i).part).toBe('done')
   const copy=structuredClone(p)
   if(q.type==='short'){
    copy.items[i].reason=' \n　'
    expect(issues(copy)).toContainEqual([i,'reason'])
    expect(progressFor(copy,i).part).toBe('mark')
   }else{
    copy.items[i].key=q.type==='many'?[0]:[]
    expect(issues(copy)).toContainEqual([i,q.type==='many'?'many':'key'])
    expect(progressFor(copy,i).part).toBe('write')
   }
   expect(()=>packet('key',copy)).toThrow()
   expect(()=>rehearsal(copy,{})).toThrow()
  }
  expect(issues(p)).toEqual([])
  expect(valid({paper:p},0)).toBe(true)
  expect(read(packet('key',p)).payload).toEqual(p)
  expect(read(packet('quiz',p)).payload).toEqual(strip(p))
  expect(rehearsal(p,{form:{},reply:{answers:[]}}).state.form).toEqual(strip(p))
  expect(read(packet('key',old)).payload).toEqual(old)
  const q=old.items[0]
  for(const type of ['short','many','bool'])expect(changeKind(q,type,en)).toMatchObject({topic:q.topic,reason:q.reason})
 }
})

it('keeps unlabelled items in scores, flags and pending work without pooling them as a single learning focus',async()=>{
 const {sample,packet,collect,correct,overview,reportCSV}=await import(model)
 for(const en of [false,true]){
  const p=sample(2,en)
  p.items[0].topic='';p.items[0].reason=''
  p.items[1].topic='　 ';p.items[1].reason=' '
  p.items[2].topic='  Evidence  '
  const right=correct(p,'Q15')
  const response={...right,flag:1}
  const [entry]=collect([],[packet('key',p),packet('answer',response)]).list
  const unmarked=overview([entry])
  expect(unmarked.pending).toBe(1)
  expect(unmarked.untagged).toBe(2)
  expect(unmarked.topics).toEqual([{topic:'Evidence',count:0,pending:1,sum:0,total:0,pct:null}])
  expect(unmarked.focus.some((f:{flags:number})=>f.flags===1)).toBe(true)
  entry.attempts[0].scores[2]=2
  const marked=overview([entry])
  expect(marked.average).toBe(70)
  expect(marked.topics).toEqual([{topic:'Evidence',count:1,pending:0,sum:2,total:5,pct:40}])
  const items=reportCSV([entry],en,'items')
  expect(items).toContain(en?'No focus specified':'未填考核重點')
  expect(items).toContain('"A","A"')
  expect(items).toContain('"A · C","A · C"')
  entry.paper.items[2].topic=''
  const plain=overview([entry])
  expect(plain).toMatchObject({topics:[],untagged:3,average:70,unmarked:0})
  entry.decisions=[{k:0,key:null,reason:'Reviewed'}]
  expect(overview([entry]).untagged).toBe(2)
 }
})
