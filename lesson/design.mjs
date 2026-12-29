// A pen, folded stationery and registration marks. Vector geometry, no web font or bitmap.
export const stillLife=()=>`<svg class="px-ill" aria-hidden="true" viewBox="0 0 308 203" fill="none">
 <defs><linearGradient id="px-paper" x2=".5" y2="1"><stop stop-color="#fff"/><stop offset=".98" stop-color="#cfc7fe"/></linearGradient>
 <linearGradient id="px-body"><stop stop-color="#f5912d"/><stop offset=".29" stop-color="#ffdd71"/><stop offset=".7" stop-color="#ffbc39"/><stop offset="1" stop-color="#ed773e"/></linearGradient>
 <pattern id="px-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.25" fill="#e1d9ff"/></pattern></defs>
 <circle cx="151" cy="110" r="121" fill="#9583fa" opacity=".3"/>
 <circle cx="244" cy="110" r="72" fill="url(#px-dots)" opacity=".36"/>
 <path d="M2 147q-3-69 35-45T11 128C-15 118 67 16 120 89" stroke="#d2c7ff" stroke-width="2" stroke-dasharray="6 6"/>
 <g transform="translate(80 22) rotate(-12 70 100)">
 <rect y="9" width="135" height="185" rx="9" transform="rotate(-8 70 100)" fill="#302777" opacity=".66"/>
 <rect y="1" width="135" height="181" rx="8" transform="rotate(-8 70 100)" fill="#77d4bd"/>
 <path d="M7 0h93l33 33v141q0 8-8 8H7q-7 0-7-8V8Q0 0 7 0" fill="url(#px-paper)"/>
 <path d="M99 0v26q0 7 7 7h27" fill="#ab9ae6"/><path d="M99 0l34 33-27-4q-4-1-4-6z" fill="#edeafe"/>
 <rect x="18" y="21" width="62" height="7" rx="3.5" fill="#514095"/>
 <rect x="18" y="33" width="39" height="4" rx="2" fill="#aaa1d5"/>
 ${[0,1,2].map((i)=>`<g transform="translate(18 ${53+i*32})"><rect width="17" height="17" rx="5" fill="white" stroke="#a199cf" stroke-width="2"/><rect x="29" y="3" width="61" height="5" rx="2.5" fill="#7569ab"/><rect x="29" y="12" width="42" height="4" rx="2" fill="#b0a6dc"/></g>`).join('')}
 <path d="M20 57l7 9 16-20M20 90l7 8 16-22" stroke="#048362" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
 </g>
 <g transform="rotate(36 216 92)"><path d="M196 21h32v123l-16 41-16-41z" fill="#302375" opacity=".27"/><rect x="202" y="9" width="30" height="133" rx="3" fill="url(#px-body)"/>
 <path d="M202 14q0-10 10-10h10q10 0 10 10v17h-30z" fill="#ef8184"/><path d="M210 10h5v16h-5z" fill="#ffc9c3"/>
 <rect x="201" y="27" width="32" height="16" rx="2" fill="url(#px-paper)"/><path d="M207 28h5v14h-5z" fill="white"/>
 <path d="M202 141q5-8 10 0 5-8 10 0 5-8 10 0l-15 36z" fill="#ffe8bd"/>
 <path d="M212 164h10l-5 13z" fill="#241d55"/>
 </g>
 <path d="M251 43l4-13 5 13 12 3-12 4-5 13-4-13-13-4zM41 37l4-10 3 10 11 3-11 3-3 10-4-10-10-3z" fill="#ffe792"/>
 <path d="M257 138l17-7m-14 17 21 1m-28 10 15 10" stroke="#b4f6d9" stroke-width="4" stroke-linecap="round"/>
</svg>`
export const digits=i=>String(i).padStart(2,'0')
export function words(t,k){
 return ({
 title:t('填上卷名。','Add a title.'),subject:t('填上科目。','Add a subject.'),author:t('用 1 至 12 個英文字母或數字作出題代號。可在中間用 - 或 _。','Use a 1–12 character author code starting with a letter or number. Only letters, numbers, - and _.'),
 stem:t('寫下完整的問題。','Write the question.'),duplicate:t('題幹重複，請補上不同的條件。','Give this repeated item a different condition.'),
 empty:t('填妥所有選項，或刪除空白選項。','Complete or remove blank options.'),repeat:t('有兩個選項相同。','Two options are identical.'),topic:t('寫下考核重點。','Add a learning focus.'),
 key:t('請點選正確的答案。','Select the correct answer.'),many:t('選至少兩個正確答案，並留一個錯項。','Mark two or more correct choices and at least one distractor.'),
 reason:t('寫下短答題的給分準則。','Add the short-answer marking guide.'),conflict:t('同一版本的內容不符','Conflicting key for this version'),
 invalid:t('檔案格式或答案不符','Invalid file or response format'),unmatched:t('缺少相同版本的評卷本','Matching key not loaded'),capacity:t('超出本工作區容量','Class capacity reached'),
 duplicateFile:t('相同版本或作答代號已收錄','Repeated key or attempt code')
 })[k]
}
