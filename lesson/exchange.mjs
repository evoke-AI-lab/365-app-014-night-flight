// No PDF engine, no execution. Read only our short plain text envelope.
// Print-to-PDF and other rewriters may strip it; use the original export.
export async function readUpload(blob){
 if(blob.size<16 || blob.size>40000000)throw Error('Size')
 const prefix=await blob.slice(0,90).text()
 if(!prefix.startsWith('%PDF')){
  if(blob.size>275000)throw Error('Size')
  return blob.text()
 }
 const m=/^%PDF-1\.4\n%DD365-Paper ([0-9]{1,6})\n/.exec(prefix)
 if(!m||Number(m[1])<16||Number(m[1])>540000)throw Error('Envelope')
 const size=Number(m[1]),count=Math.ceil(size/180),bytes=size+2*count
 const rows=(await blob.slice(m[0].length,m[0].length+bytes).text()).split('\n')
 if(rows.pop()!==''||rows.length!==count||!rows.every((r,i)=>r[0]==='%'&&r.length===Math.min(180,size-180*i)+1))throw Error('Invalid envelope')
 return decodeURIComponent(rows.map(r=>r.slice(1)).join(''))
}
