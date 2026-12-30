// The original file and its name never enter the notebook or the exchange packets.
// One shared, static JPEG per quiz, re-encoded on the user's device. Text caption stays separate.
import {exact} from './work.mjs'
export const maxChars=72000
const val=(s,i)=>s.charCodeAt(i)*256+s.charCodeAt(i+1)
export const jpegSrc=pic=>'data:image/jpeg;base64,'+pic.jpeg
export function validFigure(pic){
 if(!exact(pic,['jpeg','caption'])||typeof pic.caption!=='string'||pic.caption.length>128||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(pic.caption))return false
 const jpg=pic.jpeg
 if(typeof jpg!=='string'||jpg.length<100||jpg.length>maxChars||jpg.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(jpg))return false
 let s
 try{s=atob(jpg)}catch{return false}
 if(val(s,0)!==0xffd8||val(s,s.length-2)!==0xffd9)return false
 let found=false
 for(let i=2;i+5<s.length;){
  if(s.charCodeAt(i++)!==255)return false
  const tag=s.charCodeAt(i++),size=val(s,i)
  if(size<2||i+size>s.length-2)return false
  if(tag===0xc0||tag===0xc2){
    if(found||size<8)return false
    const h=val(s,i+3),w=val(s,i+5)
    if(!h||!w||h>1280||w>1440)return false
    found=true
  }
  if(tag===0xda)return found
  i+=size
 }
 return false
}
const decoded=async url=>{
 const pic=new Image()
 pic.src=url
 await pic.decode()
 return pic
}
export async function loadFigure(fig){
 if(!validFigure(fig))throw Error('Bad figure')
 return decoded(jpegSrc(fig))
}
export async function importFigure(file){
 if(!file||file.size>12*1024*1024||file.size<24)throw Error('Image size')
 const prefix=new Uint8Array(await file.slice(0,24).arrayBuffer())
 const at=(pos,w)=>w.split('').every((k,i)=>prefix[pos+i]===k.charCodeAt(0))
 const png=prefix[0]===137&&at(1,'PNG\r\n\x1a\n')&&at(12,'IHDR')
 const webp=at(0,'RIFF')&&at(8,'WEBP')
 const jpeg=prefix[0]===255&&prefix[1]===216&&prefix[2]===255
 if(!png&&!webp&&!jpeg)throw Error('Raster only')
 const tooBig=(w,h)=>!w||!h||w*h>24000000||w>12500||h>12500
 const dims=new DataView(prefix.buffer)
 if(png&&tooBig(dims.getUint32(16),dims.getUint32(20)))throw Error('Image size')
 const url=URL.createObjectURL(new Blob([file],{type:'image/'+(png?'png':webp?'webp':'jpeg')}))
 const canvas=document.createElement('canvas')
 try{
  const pic=await decoded(url)
  if(tooBig(pic.naturalWidth,pic.naturalHeight))throw Error('Image size')
  const ctx=canvas.getContext('2d',{alpha:false})
  const start=Math.min(1,1440/pic.naturalWidth,1080/pic.naturalHeight)
  for(const scale of [1,.73,.52,.38,.23]){
   canvas.width=Math.max(1,Math.round(pic.naturalWidth*start*scale))
   canvas.height=Math.max(1,Math.round(pic.naturalHeight*start*scale))
   ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(pic,0,0,canvas.width,canvas.height)
   for(const quality of [.89,.75,.59]){
    const text=canvas.toDataURL('image/jpeg',quality)
    const fig={jpeg:text.split(',')[1],caption:''}
    if(validFigure(fig))return fig
   }
  }
  throw Error('Reduce image')
 }finally{URL.revokeObjectURL(url);canvas.width=canvas.height=1}
}
export function previewFigure(f,e,t,interactive=true){
 if(!f)return ''
 const caption=e(f.caption||t('共用圖像','Shared figure'))
 const img=`<img src="${jpegSrc(f)}" alt="${caption}">`
 return `<figure class="px-figure">${interactive?`<button type="button" data-a="zoom-figure" aria-label="${t('放大圖像','Enlarge image')}">${img}<span>${t('放大','Zoom')} ＋</span></button>`:img}${f.caption?`<figcaption>${caption}</figcaption>`:''}</figure>`
}
