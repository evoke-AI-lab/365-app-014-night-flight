import {strip,points,letter} from './profile.mjs'
import {types} from './folio.mjs'
import {previewFigure} from './figure.mjs'
const e=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))

// The system print route has no key, response or private annotations, even
// when invoked by the browser from a populated editor or a pupil's attempt.
export function printableQuiz(value,en=false){
 const p=strip(value),t=(z,a)=>en?a:z
 const meta=[p.subject,t('出題 ','By ')+p.author,p.minutes+t(' 分鐘',' min'),p.items.length+t(' 題',p.items.length===1?' item':' items'),t('滿分 ','Total ')+points(p)]
 return `<article class="px-print">
  <div class="px-stamp"><b>DD365　/　014　·　${t('同學試卷','Student quiz')}</b><b>${e(p.id)}</b></div>
  <h1>${e(p.title)}</h1>
  <p class="px-print-meta">${meta.map(e).join('　/　')}</p>
  <p class="px-print-fields"><b>${t('作答代號','Student code')}</b> ______________　${t('日期','Date')} ____________　${t('得分','Score')} _____ / ${points(p)}</p>
  ${p.context.trim()?'<p class="px-reading">'+e(p.context)+'</p>':''}
  ${previewFigure(p.figure,e,t,false)}
  ${p.items.map((q,i)=>`<section class="keep">
   <div class="px-print-line"><b>Q${i+1}　${types(en)[q.type]}</b><b>${q.points+t(' 分',' pt'+(q.points===1?'':'s'))}</b></div>
   <p class="px-reading"><strong>${e(q.stem)}</strong></p>
   ${q.options.length?`<div class="px-print-options ${q.options.some(o=>o.length>27||o.includes('\n'))?'px-wide':''}">${q.options.map((s,j)=>`<div><b>□ ${letter(j)}</b><span>${e(s)}</span></div>`).join('')}</div>`:
    '<div class="px-writing"></div>'.repeat(Math.min(6,Math.max(3,q.points)))}
   </section>`).join('')}
   <p class="px-stamp">${t('要澄清的題號及建議（可選）','Item to clarify and suggestion (optional)')}　________________________________________________</p>
  </article>`
}
