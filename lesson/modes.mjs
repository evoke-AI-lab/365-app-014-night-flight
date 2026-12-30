// Route decisions only. Teacher permission always comes from the verified server session.
export function startMode(search,assigned,task){
 if(assigned||task!==0)return ''
 const query=new URLSearchParams(search)
 const mode=query.get('mode')
 if(mode==='teacher'||mode==='display')return mode
 if(mode==='join'||query.has('room'))return 'student'
 if(['student','write','solo'].includes(mode)||query.has('source')||query.has('prepare'))return ''
 return 'home'
}

export function invitation(address,mode,code,englishFile=false){
 const url=new URL(address)
 if(englishFile)url.pathname='/en.html'
 url.search=''
 url.searchParams.set('mode',mode)
 url.searchParams.set('room',String(code))
 url.hash='Author'
 return url.href
}

const scene=body=>`<svg class="lr-scene" viewBox="0 0 310 192" fill="none" aria-hidden="true">
 <g stroke="#19375a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`
const teacher=scene(`
 <path d="M40 125C25 81 69 51 110 52C175 53 180 6 237 29C290 51 287 147 217 159C154 170 68 195 40 125Z" fill="#b8ebe2" stroke="none"/>
 <path d="M15 103q26-46 62-27m192-4q38 11 20 49" stroke="#3ca79f" stroke-dasharray="5 8" stroke-width="2.5"/>
 <path d="M104 136l-8 33h10l12-33m88 0 9 33h-10l-13-33" fill="#e39454"/>
 <g transform="rotate(-4,158,91)">
  <rect x="65" y="34" width="189" height="112" rx="10" fill="#efb166"/>
  <rect x="73" y="42" width="173" height="96" rx="5" fill="#135868"/>
  <path d="M88 78h21m-11-11v22m17 7q44 10 60-33m-11-1 12-1 1 12" stroke="#94e3d1" stroke-width="3.5"/>
  <path d="m96 116 7 6 9-13m11 6h37" stroke="#fff" stroke-width="4"/>
  <circle cx="198" cy="83" r="24" stroke="#fff" stroke-width="4"/>
  <path d="M198 59v24h24" stroke="#ffd65b" stroke-width="5"/><path d="M197 53v-6m-6 0h12m15 12 4-4" stroke="#fff" stroke-width="4"/>
  <path d="M74 145h170" stroke="#eca25a" stroke-width="9"/>
  <rect x="64" y="136" width="192" height="10" rx="5" fill="#ffd08a"/>
  <rect x="171" y="129" width="29" height="7" rx="3" fill="white"/>
 </g>
 <g transform="rotate(13,239,133)">
  <path d="M211 92h53v66h-53z" fill="#d8e4ff"/><rect x="203" y="89" width="55" height="69" rx="6" fill="white"/>
  <rect x="217" y="86" width="25" height="10" rx="4" fill="#ffbd40"/>
  <path d="M217 110h26m-26 9h18m-18 9h24" stroke="#93acd9"/><path d="m230 141 4 4 11-13" stroke="#168876" stroke-width="4"/>
 </g>
 <g transform="rotate(-10,63,137)">
  <path d="M42 103h36m-30 1v15l-18 32q-4 10 7 10h44q11 0 6-10l-17-32v-15" fill="white"/>
  <path d="M42 133q11-5 20 0t16 0l10 19q2 9-7 9H38q-12 0-8-10z" fill="#ffce49"/>
  <path d="M48 145v1m22-1v1m-16 4q6 6 11 0" stroke-width="3.7"/>
  <rect x="44" y="99" width="30" height="7" rx="3" fill="white"/>
 </g>
 <path d="M33 50l5-13 5 13 13 5-13 5-5 13-5-13-13-5z" fill="#ffce49"/>
 <path d="m256 31 5-13m6 22 13-8m-13 19 12-1" stroke="#ef764c" stroke-width="5"/>
`)
const student=scene(`
 <path d="M35 94C49 41 79 32 127 39C196 50 236 8 264 56C306 129 218 171 143 163S18 152 35 94Z" fill="#c4d8ff" stroke="none"/>
 <path d="M18 139q-2 14 24 9m167-83q18-38 64-32" stroke="#5d89e0" stroke-width="2.5" stroke-dasharray="5 8"/>
 <g transform="rotate(-8,143,99)">
  <rect x="67" y="43" width="152" height="125" rx="9" fill="#678af6"/>
  <rect x="64" y="33" width="151" height="126" rx="8" fill="#fff"/>
  <path d="M86 46h103m-103 7h103" stroke="#e2e9f4" stroke-width="2"/>
  <path d="M92 22v19m23-19v19m23-19v19m23-19v19m23-19v19" stroke-width="5"/>
  <circle cx="88" cy="68" r="6" fill="#d2dffe"/><circle cx="88" cy="95" r="6" fill="#40ba97"/><circle cx="88" cy="122" r="6" fill="#d2dffe"/>
  <path d="M105 68h75m-75 27h44m-44 27h67m-67 15h33" stroke="#88a7e1" stroke-width="5"/>
  <path d="m81 91 7 6 15-17" stroke="#0e876a" stroke-width="4"/>
 </g>
 <g transform="rotate(32 209 110)">
  <path d="M183 112q-27 7-31-12m76 12q17-3 19-16"/><circle cx="152" cy="100" r="5" fill="#fff"/><circle cx="247" cy="96" r="5" fill="#fff"/>
  <rect x="185" y="26" width="42" height="110" rx="12" fill="#f68272"/>
  <path d="M185 55h42v77l-21 32-21-32z" fill="#ffcd49"/>
  <path d="M199 57v72" stroke="#ffe9a4" stroke-width="6"/>
  <rect x="182" y="45" width="48" height="14" rx="4" fill="#a3eadc"/>
  <path d="m185 132 8-5 8 5 9-5 9 5 8-5v5l-21 32Z" fill="#fff0d1"/>
  <path d="m199 154 7 10 7-10z" fill="#19375a"/>
  <path d="M194 84v4m21-4v4m-16 6q6 7 12 0" stroke-width="4"/>
  <path d="M191 93h3m23 0h3" stroke="#ef7d60" stroke-width="4"/>
 </g>
 <path d="M45 62l4-13 5 13 12 5-12 4-5 13-4-13-13-4z" fill="#ffce49"/>
 <path d="m266 127 4-12 5 12 12 5-12 4-5 13-4-13-12-4z" fill="#ffe07c"/>
 <path d="m32 98 9 6m-18 13 16-1m-4 20 9-9" stroke="#4a74d2" stroke-width="5"/>
`)

export function chooseMode(c){
 const {b,t,icon}=c
 function choice(which,art,title,description){
  return b('live-mode',`<span class="lr-scene-box">${art}</span>
    <span class="lr-choice-text"><span class="lr-choice-title">${title}</span>
    <span class="lr-choice-meta">${description}</span></span>
    <span class="lr-go">${icon('arrow',23)}</span>`,
   'lr-choice lr-choice-'+which,which,'aria-label="'+title+'"')
 }
 return `<section class="wrap px-root lr-start" aria-labelledby="lr-heading">
  <h1 id="lr-heading">${t('請選擇模式','Choose a mode')}</h1>
  <div class="lr-pair">
   ${choice('teacher',teacher,t('教師模式','Teacher mode'),t('開設課堂，組卷或主持競答。','Host a class, build a paper or run a quiz.'))}
   ${choice('student',student,t('學生模式','Student mode'),t('自己出題、作答或加入課堂。','Write a question, take a quiz or join a class.'))}
  </div>
 </section>`
}
