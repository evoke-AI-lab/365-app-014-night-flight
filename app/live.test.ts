import {it,expect} from 'vitest'
const moduleName='../classroom/session.mjs'
const host={role:'teacher',mayOpen:true,account:'staff',schools:['A']}
const guest={role:'student',account:'',schools:['A']}
const one={type:'one',points:2,stem:'Which bottle cooled more?',options:['A','B'],key:[1],topic:'',reason:''}
const second={...one,stem:'Which was warmer at the start?',key:[0]}
const short={type:'short',points:3,stem:'Explain the readings.',options:[],key:[],topic:'',reason:'Use readings, compare and explain.'}
async function start(){
 const {classrooms}=await import(moduleName)
 let time=1_000
 const api=classrooms({now:()=>time})
 const run=(a:object,op:string,data:object={})=>api.call(a,{op,...data})
 const open=run(host,'create',{title:'Cooling',address:'http://127.0.0.1:3614'})
 const code=open.data.code
 const teacher={...host,token:open.token}
 const call=(a:object,op:string,data:object={})=>run(a,op,{code,...data}).data
 const enter=(alias:string)=>{
  const reply=run(guest,'join',{code,alias})
  return {...guest,token:reply.token}
 }
 return {api,code,teacher,run,call,enter,tick:(n:number)=>time+=n}
}
it('keeps the join and projection links separate from private identities and submitted keys',async()=>{
 const {api,code,call,teacher,enter,run,tick}=await start()
 expect(code).toMatch(/^\d{6}$/)
 const alice=enter('007'),bob=enter('小月')
 expect(()=>enter(' 007 ')).toThrow()
 expect(()=>run(guest,'create',{title:'new'})).toThrow()
 expect(()=>call({...alice,role:'teacher'},'close')).toThrow()
 expect(()=>call({...guest,schools:['B']},'join',{alias:'GG'})).toThrow()
 expect(()=>call({...guest,token:alice.token,account:'x'},'state')).toThrow()
 expect(()=>call(alice,'submit',{items:[{...short,reason:' '}],version:0})).toThrow()
 const saved=call(alice,'submit',{items:[one,short],version:0})
 expect(saved.mine.alias).toBe('007')
 expect(saved.mine.items).toHaveLength(2)
 expect(()=>call(alice,'submit',{items:[one],version:0})).toThrow()
 for(const a of [bob,{role:'display',schools:['A']}]){
  const text=JSON.stringify(call(a,'state'))
  expect(text).not.toContain('Which bottle')
  expect(text).not.toContain('"007"')
  expect(text).not.toContain(teacher.token)
 }
 expect(call(teacher,'state').bank).toHaveLength(2)
 tick(2*60*60*1000+1)
 expect(()=>call(teacher,'state')).toThrow()
 expect(api.size()).toBe(0)
})
it('selects without duplicate stems and never silently retains replaced questions',async()=>{
 const {call,enter,teacher}=await start()
 const a=enter('A1'),b=enter('B1')
 call(a,'submit',{items:[one,short],version:0})
 call(b,'submit',{items:[one,second],version:0})
 const bank=call(teacher,'state').bank
 expect(()=>call(teacher,'select',{ids:[bank[0].id,bank[2].id]})).toThrow()
 const random=call(teacher,'random',{count:3})
 expect(new Set(random.selected).size).toBe(3)
 const ids=[bank[1].id,bank[0].id]
 expect(call(teacher,'select',{ids}).selected).toEqual(ids)
 expect(call(teacher,'select',{ids:ids.slice(0,1)}).selected).toEqual([ids[0]])
 expect(()=>call(teacher,'start',{seconds:20})).toThrow()
 call(a,'submit',{items:[one],version:1})
 expect(call(teacher,'state').selected).toEqual([])
 call(teacher,'close')
 expect(()=>call(a,'state')).toThrow()
})
it('enforces timed rounds, prevents early answer disclosure, excludes own questions and gives separate report cards',async()=>{
 const {call,enter,teacher,tick}=await start()
 const a=enter('小海'),b=enter('S04'),c=enter('阿星')
 const display={role:'display',schools:['A']}
 call(a,'submit',{items:[one,short],version:0})
 call(b,'submit',{items:[second],version:0})
 const bank=call(teacher,'state').bank
 call(teacher,'select',{ids:bank.map((v:{id:string})=>v.id)})
 const game=call(teacher,'start',{seconds:10})
 expect(game.round.total).toBe(2)
 const turn=game.round.turn
 expect(()=>enter('new')).toThrow()
 expect(()=>call(teacher,'next')).toThrow()
 expect(()=>call(b,'answer',{turn:'wrong',picks:[1]})).toThrow()
 expect(()=>call(b,'submit',{version:1,items:[one]})).toThrow()
 expect(call(a,'answer',{turn,picks:[1]}).round.own).toBe(true)
 call(b,'answer',{turn,picks:[1]})
 expect(()=>call(b,'answer',{turn,picks:[0]})).toThrow()
 for(const who of [display,c]){
  const state=call(who,'state')
  expect(JSON.stringify(state.round)).not.toMatch(/"key"|"reason"|小海|S04|阿星|Use readings/)
 }
 tick(10001)
 expect(call(c,'state').phase).toBe('locked')
 expect(()=>call(c,'answer',{turn,picks:[1]})).toThrow()
 expect(call(teacher,'reveal').round.question.key).toEqual([1])
 const next=call(teacher,'next').round
 expect(next.index).toBe(1)
 expect(()=>call(a,'answer',{turn,picks:[1]})).toThrow()
 call(c,'answer',{turn:next.turn,picks:[0]})
 call(teacher,'lock');call(teacher,'reveal')
 const finished=call(teacher,'finish')
 expect(finished.report.players.map((p:{pct:number})=>p.pct)).toEqual([0,100,50])
 expect(finished.report.items[0]).toMatchObject({eligible:2,answered:1,correct:1,missed:1})
 expect(call(c,'state').card).toMatchObject({earned:2,total:4,pct:50})
 expect(JSON.stringify(call(display,'state'))).not.toMatch(/小海|S04|阿星|Use readings/)
 expect(call(teacher,'restart').phase).toBe('write')
})

it('preserves ties and excludes practice from rankings, group progress and class averages',async()=>{
 const {call,teacher,enter}=await start()
 const writer=enter('001')
 call(writer,'submit',{items:[one],version:0})
 call(teacher,'random',{count:1,quick:true})
 const begin=()=>call(teacher,'start',{seconds:10})
 const finish=()=>{call(teacher,'lock');call(teacher,'reveal');return call(teacher,'finish')}
 begin()
 expect(finish().report).toMatchObject({average:null,ranked:0,items:[{eligible:0,pct:null}]})
 expect(call(writer,'state').card).toMatchObject({total:0,earned:0,pct:null,practice:1,rank:null})
 call(teacher,'restart')
 const players=[enter('02'),enter('03'),enter('04')]
 const {turn}=begin().round
 for(const player of players.slice(0,2))call(player,'answer',{turn,picks:[1]})
 const result=finish()
 expect(result.challenge).toEqual({correct:2,eligible:3})
 expect(result.report.average).toBe(66.7)
 expect(result.report.players.map((p:{rank:number|null})=>p.rank)).toEqual([null,1,1,3])
 expect(call(players[2],'state').card).toMatchObject({missed:1,earned:0,total:2,rank:3})
})

it('holds forty five-item submissions and limits distinct game and paper draws',async()=>{
 const {call,enter,teacher,tick}=await start()
 let writer
 for(let i=1;i<=40;i++){
  writer=enter('W'+i)
  const items=[one,one,one,second,short].map((q,n)=>({...q,stem:i+'-'+n+' '+q.stem}))
  call(writer,'submit',{items,version:0})
 }
 const state=call(teacher,'state')
 expect(state.bank).toHaveLength(200)
 expect(state.writers).toBe(40)
 expect(()=>enter('W41')).toThrow()
 expect(()=>call(teacher,'random',{count:21})).toThrow()
 const draw=call(teacher,'random',{count:20,quick:true})
 expect(new Set(draw.selected).size).toBe(20)
 expect(draw.bank.filter((o:{id:string,q:{type:string}})=>draw.selected.includes(o.id)&&o.q.type==='short')).toHaveLength(0)
 expect(()=>call(teacher,'start',{seconds:10,paperId:state.paperId})).toThrow()
 const status=()=>call(teacher,'state',{revision:draw.revision})
 expect(status().online).toHaveLength(40)
 expect(status()).not.toHaveProperty('bank')
 tick(18000)
 expect(status().online).toHaveLength(0)
 call(writer!,'state')
 expect(status().online).toHaveLength(1)
})

it('protects a frozen selection and drops removed writers and their private keys',async()=>{
 const {call,enter,teacher}=await start()
 const a=enter('小雨')
 const items=[one,second,short]
 call(a,'submit',{items,version:0})
 const voted=call(teacher,'random',{count:2,quick:true})
 call(teacher,'admit',{accepting:false})
 expect(()=>call(a,'submit',{items:[second],version:1})).toThrow()
 expect(()=>enter('W03')).toThrow()
 expect(call(teacher,'state').selected).toEqual(voted.selected)
 const removed=call(teacher,'remove',{id:voted.players[0].id})
 expect(removed.selected).toHaveLength(0)
 expect(removed.bank).toHaveLength(0)
 expect(()=>call(a,'state')).toThrow()
 call(teacher,'admit',{accepting:true})
 expect(call(enter('小雨'),'state').mine.items).toHaveLength(0)
})
