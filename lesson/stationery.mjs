// Original cut-paper illustrations. All artwork stays inside the offline bundle.
const lines='stroke="#20365d" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"'
export function typeIcon(kind){
 const art={
  one:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
  many:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7 12 3 3 7-7"/>',
  bool:'<path d="m2 10 3 3 5-6m3 1 8 8m-8 0 8-8"/>',
  short:'<path d="m4 15 12-12 4 4-12 12-5 1zM14 5l4 4M11 20h10"/>',
  more:'<path d="M4 12h.01M12 12h.01M20 12h.01" stroke-width="4"/>',
  list:'<path d="M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11"/>',
  tick:'<path d="m4 13 5 5 11-12"/>',
  clip:'<path d="M12 3a5 5 0 0 1 5 5v9a4 4 0 0 1-8 0V8a2 2 0 1 1 4 0v8"/>'
 }
 return `<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none">${art[kind]}</svg>`
}
export function professor(done=false){
 return `<svg class="pw-prof" viewBox="0 0 220 193" fill="none" aria-hidden="true">
 <g stroke-linecap="round" stroke-linejoin="round">
  <ellipse cx="108" cy="179" rx="71" ry="6.7" fill="#182c60" opacity=".09"/>
  <g stroke="#224074" stroke-width="2.7">
   <path d="M185 29q1 14 14 16-12 1-16 14-2-14-13-16 12-2 15-14Z" fill="#ffda54"/>
   <path d="M24 87q2 9 11 11-10 1-12 10-2-10-10-11 10 0 11-10Z" fill="#6bdccb"/>
   <path d="m38 46-12-8m9 18-14-1m28-15-5-14" stroke="#3665df" stroke-width="3.6"/>
   <path d="m173 134 13-5m-9 15 17 3m-24 5 10 10" stroke="#f6a634" stroke-width="3.3"/>
   <path d="M71 111q-26 6-24 28m78-31q26-3 34-25" stroke="#fff" stroke-width="12"/>
   <path d="M71 111q-26 6-24 28m78-31q26-3 34-25" stroke="#1f3259" stroke-width="5.5"/>
   <g transform="rotate(13 103 92)" stroke="#1c3158" stroke-width="3.8">
    <path d="M71 17q1-10 14-10h34q14 0 15 13v105l-31 49-32-49Z" fill="#fff" stroke="white" stroke-width="15"/>
    <path d="M71 17q1-10 14-10h34q14 0 15 13v25H71Z" fill="#ff8779"/>
    <path d="M118 9q10 3 10 13v18" stroke="#e95c60" stroke-width="7"/>
    <path d="M80 24v-6q0-4 8-4h12" stroke="#ffd6c0" stroke-width="4.4"/>
    <path d="M71 35h63v88l-31 48-32-48Z" fill="#ffcf40"/>
    <path d="M122 45h10v79h-10z" fill="#f59e27" stroke="none"/>
    <path d="M79 47v72" stroke="#fff396" stroke-width="7"/>
    <path d="M70 123q9-14 18 0 12-14 24 0 11-15 22 0l-31 49Z" fill="#ffdfac"/>
    <path d="m94 157 9 15 10-15q-11-8-19 0" fill="#223658"/>
    <path d="M94 135l6 10m14-11-4 10" stroke="#eda361" stroke-width="2.8"/>
    <rect x="68" y="29" width="69" height="19" rx="5" fill="#80cde9"/>
    <path d="M72 35h59m-59 7h59" stroke="#43768c" stroke-width="1.7"/>
    <path d="M76 33v11" stroke="white" stroke-width="5"/>
    <path d="M78 59q6-6 11-3m25-1q6-2 11 3" stroke-width="3.3"/>
    <path d="M61 75h79"/>
    <g fill="#fffef6">
     <circle cx="84" cy="78" r="17"/><circle cx="122" cy="78" r="17"/>
    </g>
    ${done?'<path d="M78 79q7-9 13 0m24 0q6-9 13 0"/>':'<path d="M84 76v5m37-5v5" stroke-width="7"/>'}
    <path d="M95 99q8 18 17-1Z" fill="#f46d71" stroke-width="2.8"/>
    <path d="M81 100h5m34-1h6" stroke="#f87a72" stroke-width="5.5"/>
   </g>
   <path d="M36 136q-3 6 0 14t9 5q8 2 11-5l4-10q2-5-3-6t-6 3q-6-10-15-1Z" fill="white" stroke-width="3.4"/>
   <path d="M40 144v5m6-3v5" stroke-width="2.3"/>
   <g transform="rotate(15 163 75)">
    <path d="M150 90q-12-8-8-19 2-6 7-3l3 6 1-18q1-10 8-6l3 16q7-5 10 0 9-2 9 6 4 3 1 10t-14 14Z" fill="white" stroke-width="3.4"/>
    <path d="M164 66v8m10-8v10m8-6v8"/>
    <path d="M150 84q11 1 22 8l-3 8-22-7Z" fill="#8edaca" stroke-width="3"/>
   </g>
  </g>
  <path d="M16 177q39-9 66-3-45 5-29 8l44-5" stroke="#3e61d4" stroke-width="3"/>
 </g></svg>`
}
export const marker=`<svg class="pw-marker" viewBox="0 0 110 18" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="M6 10Q39 3 106 6L98 11Q50 8 4 15" stroke="#ffdb66" stroke-width="6"/></svg>`
