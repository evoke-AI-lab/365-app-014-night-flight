import {it,expect} from 'vitest'
const file='../lesson/profile.mjs', pdf='../lesson/room/sheet-pdf.mjs', transfer='../lesson/exchange.mjs'
it('round trips only the intended classroom content from an A4 file',async()=>{
 const {sample,packet,correct,strip,read}=await import(file)
 const {imagePDF}=await import(pdf)
 const {readUpload}=await import(transfer)
 const p=sample(); p.items[0].reason='PRIVATE'; p.context='漢'.repeat(745)
 const quiz=await imagePDF([new Blob(['jpeg'])],'',packet('quiz',p))
 expect((await quiz.text())).not.toContain('PRIVATE')
 expect(read(await readUpload(quiz)).payload).toEqual(strip(p))
 const answer=await imagePDF([new Blob(['jpeg'])],'',packet('answer',correct(p,'G1')))
 expect(read(await readUpload(answer)).kind).toBe('answer')
 expect(await readUpload(new Blob([packet('key',p)]))).toEqual(packet('key',p))
 await expect(readUpload(new Blob(['%PDF-1.4\n%DD365-Paper 903\n%33\n']))).rejects.toThrow()
 await expect(readUpload(new Blob(['%PDF-1.4\n0 0 obj bad']))).rejects.toThrow()
})
it('allows a long Chinese paper, preserving byte offsets of the PDF object table',async()=>{
 const {sample,packet,strip,read}=await import(file)
 const {imagePDF}=await import(pdf)
 const {readUpload}=await import(transfer)
 const p=sample()
 const q=p.items[0]
 p.items=Array.from({length:20},(_,i)=>({...q,stem:'問'.repeat(375)+i,options:Array.from({length:6},(_,k)=>'項'.repeat(115)+k),reason:'由'.repeat(310)}))
 const out=imagePDF([new Blob(['abc'])],'',packet('key',p))
 expect(read(await readUpload(out)).payload).toEqual(p)
 const txt=await out.text()
 expect(txt.slice(Number(txt.split('startxref\n')[1].split('\n')[0]),-1).startsWith('xref')).toBe(true)
 expect(read(await readUpload(imagePDF([new Blob(['abc'])],'',packet('quiz',p)))).payload).toEqual(strip(p))
})
