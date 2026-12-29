// The writer only receives the teacher's own summary. Pupil notes never
// create a clarification flag or change the mark for a response.
export const noteLimit=240
export function starters(en=false){
 return en?[
  ['clear','What helped','I understood this part because '],
  ['word','A tricky word','I would like an explanation of the word '],
  ['change','My idea','I would make it clearer by ']
 ]:[
  ['clear','哪裏清楚','我看懂這一題，因為'],
  ['word','哪個詞難懂','我不明白的詞是'],
  ['change','我有建議','我建議']
 ]
}
export function appendStarter(note,id,en=false){
 const phrase=starters(en).find(([name])=>name===id)?.[2]
 if(!phrase||note.endsWith(phrase))return note
 const next=note+(note&&!note.endsWith('\n')?'\n':'')+phrase
 return next.length<noteLimit?next:null
}
export function peerView(c){
 const {b,e,en,t,icon,area,set}=c
 function prompts(){
  return `<div role="group" aria-label="${t('用一句話開始','Start a sentence')}" class="pw-starters">
   ${starters(en()).map(([id,label])=>b('note-start',label,'pw-starter pw-'+id,id)).join('')}
   </div><p role="status" class="pw-note-hint"></p>`
 }
 function begin(s,id){
  const {reply}=s
  const field=area.querySelector('[data-text=feedback]')
  if(!field)return
  const note=appendStarter(reply.note,id,en())
  const hint=area.querySelector('.pw-note-hint')
  hint.textContent=''
  if(note===null)hint.textContent=t('餘下位置不足，已保留原文。請先縮短意見。','Not enough room. Shorten the note first. Your text is unchanged.')
  else if(note!==reply.note&&set({...s,reply:{...reply,note}},false))field.value=note
  field.focus({preventScroll:true})
  field.setSelectionRange(field.value.length,field.value.length)
  field.scrollTop=field.scrollHeight
  field.scrollIntoView({block:'nearest'})
 }
 function read(attempts){
  const notes=attempts.map(a=>a.reply).filter(r=>r.flag||r.note.trim())
  if(!notes.length)return ''
  const n=notes.length
  return `<details class="px-context pw-notes">
    <summary>${icon('book',17)}${t('同學意見（'+n+' 則）','Peer feedback ('+n+')')}</summary>
    <p class="sub">${t('只供教師查閱。請整理成自己的評語，不要轉載原文、代號或答案。','For teacher review only. Summarise in your own words. Omit quotes, codes and answers.')}</p>
    <ul data-scroll="peer-notes">${notes.map(r=>`<li><b>${r.flag?t('第 '+r.flag+' 題待說明','Clarify item '+r.flag):t('一般意見','General feedback')}</b>
     ${r.note.trim()?`<p class="break">${e(r.note)}</p>`:''}</li>`).join('')}</ul>
   </details>`
 }
 return {prompts,begin,read}
}
