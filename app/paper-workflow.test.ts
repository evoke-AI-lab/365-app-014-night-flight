import {it, expect} from 'vitest'
const src='../lesson/profile.mjs'
const printing='../lesson/print.mjs'
it('starts bilingual General Studies inquiry drafts that need the writer’s own questions and keys',async()=>{
 const {inquiry,valid,issues,points,packet,strip,read}=await import(src)
 for(const en of [false,true])for(const id of ['lunch','shade']){
  const p=inquiry(id,en)
  expect(valid({paper:p},0)).toBe(true)
  expect(points(p)).toBe(10)
  expect(p.items.map((q:any)=>q.type)).toEqual(['one','many','short'])
  expect(issues(p)).toContainEqual([-1,'author'])
  expect(p.items.every((q:any)=>q.topic&&!q.stem&&!q.reason&&!q.key.length)).toBe(true)
  expect(()=>packet('quiz',p)).toThrow()
  p.author='A-8'
  for(const [i,q] of p.items.entries()){
   q.stem='Question '+i
   q.options=q.options.map((_:string,n:number)=>'Choice '+n)
   q.key=i===0?[1]:i===1?[0,2]:[]
   q.reason='TEACHER-ONLY'
  }
  expect(read(packet('quiz',p)).payload).toEqual(strip(p))
  expect(packet('quiz',p)).not.toContain('TEACHER-ONLY')
 }
})
it('never pairs a return with a disputed key, regardless of file order',async()=>{
 const {sample,correct,packet,collect}=await import(src)
 const a=sample(0),b=sample(1)
 const oldKey=packet('key',a),answer=packet('answer',correct(a,'S1'))
 a.items[0].key=[2]
 const disputed=packet('key',a)
 for(const keys of [[oldKey,disputed],[disputed,oldKey]]){
  const result=collect([],[keys[0],answer,keys[1],packet('key',b),packet('answer',correct(b,'S2'))])
  expect(result.counts).toMatchObject({keys:1,replies:1,conflict:3})
  expect(result.list[0].paper.id).toBe(b.id)
 }
 const prior=collect([],[oldKey]).list
 expect(collect(prior,[answer,disputed]).list).toEqual(prior)
 expect(collect(prior,[answer]).counts.replies).toBe(1)
})
it('keeps transcriptions separate from counted returns until submitted and validates drafts on reopen',async()=>{
 const {initial,correct,valid,overview,collect,packet,start,strip,recordPaper}=await import(src)
 const s=initial(2),p=s.demo[0].paper
 s.library=collect([],[packet('key',p)]).list
 const x=s.library[0]
 x.draft=start(strip(p)).reply
 expect(valid(s,2)).toBe(true)
 expect(overview(s.library).total).toBe(0)
 expect(recordPaper(x)).toBe('invalid')
 x.draft.id='MISMATCH'
 expect(valid(s,2)).toBe(false)
 x.draft=correct(p,'P-1')
 expect(recordPaper(x)).toBe('ok')
 expect(x.draft).toBeUndefined()
 expect(overview(s.library)).toMatchObject({total:1,pending:1,graded:0,unmarked:1})
 x.draft=correct(p,'p-1')
 expect(recordPaper(x)).toBe('duplicate')
 expect(x.draft.code).toBe('p-1')
 expect(x.attempts).toHaveLength(1)
 x.decisions=[{k:3,key:null,reason:'Withdraw'}]
 expect(valid(s,2)).toBe(true)
 expect(overview(s.library)).toMatchObject({graded:1,unmarked:0})
 x.draft.answers[0]=[4]
 expect(valid(s,2)).toBe(false)
})
it('creates answer-free printable markup even from a key and escapes pupil text',async()=>{
 const {sample,strip}=await import(src)
 const {printableQuiz}=await import(printing)
 const p=sample(0)
 p.title='Study <table> & <script>!'
 p.items[2].reason='TEACHER-ONLY'
 p.items[2].topic='HIDDEN'
 const text=printableQuiz(p,false)
 expect(text).toBe(printableQuiz(strip(p),false))
 expect(text).not.toMatch(/<script>|TEACHER-ONLY|HIDDEN|checked/)
 expect(text).toContain('&lt;script&gt;')
 expect(text).toContain(p.id)
 expect(text).toContain('作答代號')
 expect(printableQuiz(p,true)).toContain('Student code')
})
