import {it,expect} from 'vitest'
const src='../lesson/profile.mjs'
it('distinguishes a disputed student key from teacher marking without changing the paper or re-importing',async()=>{
 const {sample,correct,packet,collect,detail,overview,initial,valid,reportCSV}=await import(src)
 const p=sample(0)
 const a=correct(p,'S1')
 p.items[0].key=[0]
 const txt=packet('key',p)
 const x=collect([],[txt,packet('answer',a)]).list[0]
 x.attempts[0].scores[3]=4
 x.rubric=[2,3,2,1]
 expect(detail(x).totals).toEqual([8])
 x.decisions=[{k:0,key:[1],reason:'Both branches are independent.'}]
 const state={...initial(2),library:[x]}
 expect(valid(state,2)).toBe(true)
 expect(detail(x).totals).toEqual([10])
 expect(detail(x).quality).toBe(8)
 expect(overview([x]).average).toBe(100)
 expect(reportCSV([x],true,'items')).toContain('Both branches')
 const y=collect([x],[txt,packet('answer',{...a,code:'S2'})])
 expect(y.counts).toMatchObject({replies:1,duplicate:1})
 expect(detail(y.list[0]).items[0].full).toBe(2)
 expect(packet('key',x.paper)).toEqual(txt)
 expect(detail({...x,decisions:[]}).totals).toEqual([8])
 for(const key of [[7],[],[0,1],[0],[1,1]]){
  x.decisions[0].key=key
  expect(valid(state,2)).toBe(false)
 }
})
it('withdrawal keeps answers and avoids a zero for a pending or wholly void paper',async()=>{
 const {initial,valid,overview,detail}=await import(src)
 const s=initial(2),x=s.demo[0]
 x.decisions=[{k:3,key:null,reason:'Void this item'}]
 expect(valid(s,2)).toBe(true)
 expect(detail(x)).toMatchObject({pending:0,total:6,complete:6})
 expect(overview([x]).topics).toHaveLength(3)
 expect(detail(x).items[3].voided).toBe(true)
 x.decisions=x.paper.items.map((_:any,k:number)=>({k,key:null,reason:'Void '+k}))
 expect(valid(s,2)).toBe(true)
 expect(overview([x])).toMatchObject({total:6,graded:0,pending:0,voided:6,average:null})
 expect(overview([x]).students[0]).toMatchObject({pending:0,voided:1,average:null})
 expect(overview([x]).topics).toEqual([])
 x.decisions.pop()
 expect(detail(x)).toMatchObject({total:4,pending:1})
 expect(x.attempts).toHaveLength(6)
 x.decisions.push({...x.decisions[0]})
 expect(valid(s,2)).toBe(false)
})
it('keeps authorship separate from scores for pupils who both write and answer',async()=>{
 const {initial,overview,reportCSV}=await import(src)
 const x=initial(2).demo
 x[0].paper.author='s01'
 const r=overview(x)
 expect(r.contributors).toHaveLength(7)
 const c=r.contributors.find((p:any)=>p.code==='S01')
 expect(c.designs).toEqual([0])
 expect(c.marks).toHaveLength(1)
 expect(c.pending).toBe(1)
 expect(reportCSV(x,false,'students')).toContain(x[1].paper.id)
 expect(reportCSV(x,true,'students')).toContain('B02')
})
