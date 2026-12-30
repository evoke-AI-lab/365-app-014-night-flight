import {it,expect} from 'vitest'
const base='../lesson/profile.mjs',images='../lesson/figure.mjs',pdf='../lesson/room/sheet-pdf.mjs',transfer='../lesson/exchange.mjs'
it('permits a local diagram, not external links or hidden solution fields, on the exchange copy',async()=>{
 const {validFigure}=await import(images)
 const {seeded,valid,sample,strip,packet,read}=await import(base)
 const {imagePDF}=await import(pdf),{readUpload}=await import(transfer)
 for(const code of ['010','011','012','013'])for(const en of [true,false]){
   const p=seeded(code,en)
   expect(valid({paper:p},0)).toBe(true)
   expect(validFigure(p.figure)).toBe(true)
   expect(p.items[0].stem).toBe('')
   const paper={...sample(),figure:p.figure}
   expect(read(await readUpload(imagePDF([new Blob(['sample'])],'',packet('quiz',paper)))).payload).toEqual(strip(paper))
   for(const wrong of [{...p.figure,jpeg:'//example.org/'},{...p.figure,key:'hidden'},{...p.figure,caption:'a'.repeat(129)},{...p.figure,jpeg:'b'.repeat(99900)}]){
    expect(valid({paper:{...paper,figure:wrong}},0)).toBe(false)
   }
 }
 expect(read(packet('quiz',sample()))).toMatchObject({payload:strip(sample())})
})
it('keeps a large school diagram and a twenty-item Chinese key within the transport limits',async()=>{
 const {sample,seeded,packet,read}=await import(base)
 const {imagePDF}=await import(pdf),{readUpload}=await import(transfer)
 const p=sample(),q=p.items[0]
 p.context='圖'.repeat(750);p.figure=seeded('013').figure
 p.items=Array.from({length:20},(_,i)=>({...q,stem:'問'.repeat(390)+i,options:Array.from({length:6},(_,k)=>'項'.repeat(118)+k),reason:'由'.repeat(348),topic:'概'.repeat(40)}))
 const key=packet('key',p)
 expect(read(await readUpload(imagePDF([new Blob(['x'])],'',key))).payload).toEqual(p)
})
