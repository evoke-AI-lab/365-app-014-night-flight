import {it,expect} from 'vitest'
const file='../lesson/profile.mjs'
it('validates unissued drafts without allowing them to be distributed',async()=>{
 const {initial,valid,empty,issues,packet,sample}=await import(file)
 for(const lang of ['en','zh-HK'])for(let i=0;i<3;i++) expect(valid(initial(i,lang),i)).toBe(true)
 const blank=empty()
 expect(issues(blank).length).toBeGreaterThan(3)
 expect(()=>packet('key',blank)).toThrow()
 const copy=sample(0)
 copy.items[0].options[1]='  '+copy.items[0].options[0]+' '
 expect(issues(copy)).toContainEqual([0,'repeat'])
 expect(()=>packet('quiz',copy)).toThrow()
 copy.items[1].key=[0,0]
 expect(valid({paper:copy},0)).toBe(false)
})
it('keeps answer keys and teaching notes out of student copies',async()=>{
 const {sample,strip,packet,read,start,valid}=await import(file)
 const paper=sample(0,true)
 paper.items[0].reason='PRIVATE <secret>'
 const txt=packet('quiz',paper)
 expect(txt).not.toMatch(/PRIVATE|"reason"|"key"|"topic"/)
 expect(read(txt).payload).toEqual(strip(paper))
 const bad=JSON.parse(txt);bad.payload.items[0].key=[0]
 expect(()=>read(JSON.stringify(bad))).toThrow()
 const s=start(strip(paper))
 expect(valid(s,1)).toBe(true)
 expect(()=>packet('answer',s.reply)).toThrow()
 expect(()=>read('{"format":"DD365-Work","version":1}')).toThrow()
})
it('joins different papers in any order, isolates versions and rejects duplicate codes',async()=>{
 const {sample,packet,collect,initial,correct,valid}=await import(file)
 const a=sample(0),b=sample(1)
 const key=packet('key',a),ans=packet('answer',correct(a,'ST2'))
 const x=collect([], [ans,packet('key',b),key,ans,packet('answer',correct(b,'ST2'))])
 expect(x.counts).toMatchObject({keys:2,replies:2,duplicate:1})
 expect(valid({...initial(2),library:x.list},2)).toBe(true)
 expect(collect(x.list,[key]).counts.duplicate).toBe(1)
 const conflict=structuredClone(a);conflict.title+='!'
 expect(collect(x.list,[packet('key',conflict)]).counts.conflict).toBe(1)
 expect(collect([],[ans]).counts.unmatched).toBe(1)
 expect(collect(x.list,[packet('answer',{...correct(a,'P3'),answers:[[0]]})]).counts.invalid).toBe(1)
 expect(collect(x.list,['<script>bad data</script>']).counts.invalid).toBe(1)
})
it('keeps unresolved marks out of totals and scores multiple answers by set',async()=>{
 const {sample,packet,collect,correct,detail,overview,points,reportCSV,valid,initial}=await import(file)
 const a=sample(0),reply=correct(a,'P9')
 reply.answers[1].reverse()
 const entry=collect([],[packet('key',a),packet('answer',reply)]).list[0]
 expect(detail(entry).totals).toEqual([null])
 expect(detail(entry).items[1].full).toBe(1)
 expect(overview([entry]).average).toBe(null)
 expect(overview([entry]).quality).toBe(null)
 entry.attempts[0].scores[3]=a.items[3].points
 expect(detail(entry).totals).toEqual([points(a)])
 entry.attempts[0].reply.answers[1]=[0]
 expect(detail(entry).items[1].full).toBe(0)
 entry.rubric=[3,3,3,3];entry.comment='  =1+1'
 expect(overview([entry]).quality).toBe(12)
 expect(reportCSV([entry],false)).toContain("'  =1+1")
 entry.attempts[0].scores[0]=999
 expect(valid({...initial(2),library:[entry]},2)).toBe(false)
})
it('keeps demonstration responses apart from the blank teacher inbox',async()=>{
 const {initial,valid,overview,detail}=await import(file)
 const {demo,library}=initial(2)
 expect(library.length).toBe(0)
 expect(demo.length).toBeGreaterThan(1)
 expect(overview(demo).students.length).toBeGreaterThan(2)
 expect(detail(demo[0]).pending).toBeGreaterThan(0)
 expect(valid({demo,library:[{...demo[0],attempts:[demo[0].attempts[0],demo[0].attempts[0]]}]},2)).toBe(false)
})
