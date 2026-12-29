// The Hillman bar and desk remain mounted. Only this activity's visibility changes.
// Their existing controls still handle language, assignments, files and unsaved work.
export function modeBar(c){
 let current='home'
 const bar=`
 :host([data-paper="home"]) [data-kit]:is([data-kit=undo],[data-kit=redo],[data-kit=desk],[data-kit=files]),
 :host([data-paper="host"]) [data-kit]:is([data-kit=undo],[data-kit=redo],[data-kit=files]),
 :host([data-paper="student"]) [data-kit=desk],
 :host([data-paper="display"]) [data-kit]:not([data-kit=language]){display:none!important}
 :host([data-paper="display"]) .logolink{display:flex!important}
 :host([data-paper="host"]) .global [data-kit=desk]{display:flex!important}
 `
 const desk=`
 :host([data-paper="student"]) [data-kit=desk],
 :host([data-paper="home"]) [data-kit=desk],
 :host(:is([data-paper="host"],[data-paper="home"])) [data-kit]:is([data-kit=files],[data-kit=demo],[data-kit=restart]){display:none!important}
 `
 function apply(tag,rules){
  const host=document.querySelector(tag),root=host?.shadowRoot
  if(!root)return
  if(host.dataset.paper===current)return
  host.dataset.paper=current
  if(root.querySelector('style[data-p14-roles]'))return
  const style=document.createElement('style')
  style.setAttribute('data-p14-roles','')
  style.textContent=rules
  root.append(style)
 }
 document.addEventListener('keydown',ev=>{
  if(ev.defaultPrevented||ev.isComposing||ev.target.closest?.('input,select,textarea,[contenteditable=true]'))return
  const key=ev.key.toLowerCase()
  if(current!=='host'&&current!=='review'&&ev.altKey&&!ev.ctrlKey&&!ev.metaKey&&key==='p')ev.preventDefault()
  if(['home','host','display'].includes(current)&&(ev.ctrlKey||ev.metaKey)&&!ev.altKey&&['z','y'].includes(key))ev.preventDefault()
 },true)
 return mode=>{
  current=c.assigned?(c.idx()===2?'review':'student'):mode
  // start() renders once before the template mounts its two open shadow roots.
  queueMicrotask(()=>{apply('dd365-bar',bar);apply('dd365-desk',desk)})
 }
}
