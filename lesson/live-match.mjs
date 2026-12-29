import {letter,label} from './profile.mjs'

export function matchUI(c,x,{btn,save,draw}){
 const {t,e,icon,on,off,art}=c
 const pct=n=>n===null?'—':n+'%'
 const empty=()=>t('未答','No answer')
 function challenge(v){
  if(!v)return ''
  const hit=v.eligible?v.correct/v.eligible:0
  return `<div class="lr-goal ${hit>=.7?'lr-goal-reached':''}"><div class="lr-between"><strong>${icon('star')} ${t('全班挑戰','Team challenge')}</strong>
   <span>${v.eligible?(t('答對人次 ','Correct ')+v.correct+' / '+v.eligible+' · '+Math.round(1000*hit)/10+'% · '+t('目標 70%','Goal 70%')):t('練習回合','Practice round')}</span></div>
   <div class="lr-scale"><span style="width:${100*hit}%"></span><i></i></div>
   ${hit>=.7?'<b>'+icon('star',19)+' '+t('全班達標！','Goal reached!')+'</b>':''}</div>`
 }
 function stats(s){
  if(!s.eligible)return '<p class="lr-caption">'+t('本題只供練習，全班沒有可計分的作答。','Practice only. No eligible responses for this item.')+'</p>'
  return `<p class="lr-caption">${t('答對 ','Correct ')+s.correct+' / '+s.eligible+t('　未答 ','　Missed ')+s.missed+t('　不計自出題。多選題每項分開統計。','　Own items excluded. Multiple selections count separately.')}</p>`
 }
 function round(s){
  const r=s.round,q=r.question,player=x.mode==='student',teacher=x.mode==='teacher',open=s.phase==='playing',show=s.phase==='reveal'
  const submitted=!!r.picks?.length,buttons=player&&open&&!submitted,chosen=submitted?r.picks:x.picks
  const last=r.index+1===r.total
  const prompt=q.type==='many'?t('多選 · 選齊所有正解','Multiple · Select all correct choices'):q.type==='bool'?t('是非 · 選一項','True / false · Pick one'):t('單選 · 選一項','Single · Pick one')
  const hostButton=open?btn('lock',art('clock',t('提早鎖答','Lock now'))):!show?btn('reveal',art('eye',t('公布答案','Reveal answer')),'primary'):last?
    btn('finish',art('star',t('結束並查看成績','Finish and see results')),'primary'):btn('next',art('arrow',t('下一題','Next question')),'primary')
  const announcement=show?(r.own?t('練習題，不計分','Practice only'):r.mark?.correct?t('答對了！','Correct!'):submitted?t('再看看正解','Check the key'):empty()):
   submitted?t('已鎖定你的答案','Answer recorded'):open?t('選好後記得送出','Choose, then submit'):t('作答時間已到','Time is up')
  return `<section class="lr-game">
   <div class="lr-gamehead"><div><span>${icon('bolt')} ${t('全班競答','Class challenge')}</span>
    <strong>${t('第 ','Item ')}${r.index+1} / ${r.total}</strong></div>
    ${open?'<div class="lr-progress" aria-hidden="true" data-live-clock><div></div></div>':'<div class="lr-lock-line" aria-hidden="true"></div>'}
    ${open?`<div class="lr-timer"><b data-remaining></b> ${t('秒','s')}</div>`:`<strong>${show?t('答案揭曉','Revealed'):t('已鎖答','Locked')}</strong>`}
   </div>
   <div class="lr-panel lr-play">
   <div class="lr-between"><b>${prompt}</b><span>${q.points} ${t('分','pt')}</span></div>
   <h1>${e(q.stem)}</h1>
   ${r.own?`<p class="lr-tip">${t('這是你出的題目，可試答，不計入成績。','You wrote this item. Try it for practice, with no effect on your score.')}</p>`:''}
   <div class="lr-options">${q.options.map((option,j)=>{
    const hit=player&&chosen.includes(j),correct=show&&q.key.includes(j)
    const proportion=show&&r.stats.eligible?r.stats.choices[j]/r.stats.eligible:0
    const text=`<b>${letter(j)}</b><span>${e(option)}${show?`<small>${correct?t('正解　','Key  '):''}${hit?t('我的作答　','My pick  '):''}${r.stats.eligible?Math.round(proportion*100)+'%':''}</small>`:''}</span>${correct||hit?icon(show&&!correct?'x':'check',22):''}`
    const cls='lr-option lr-tone-'+j+(hit?' lr-picked':'')+(correct?' lr-correct':show&&hit?' lr-missed':'')
    return buttons?btn('pick',text,cls,j,on(hit)):`<div class="${cls}">${text}</div>`
   }).join('')}</div>
   <div class="lr-between lr-status"><p aria-live="polite" ${show&&r.mark?.correct&&!r.own?'class="lr-nice"':''}>${show&&r.mark?.correct&&!r.own?icon('star',22):''}${player?announcement:show?t('正解 ','Key ')+label(q.key):t('已提交','Responses in')}${!player&&!show?`　<b data-count="answered">${r.answered}</b> / ${s.people}`:''}</p>
    ${buttons?btn('answer',art('check',t('送出答案','Submit answer')),'primary','',off(!x.picks.length)):teacher?hostButton:''}
    ${player&&show&&!r.own?`<strong>${r.mark.earned} / ${r.mark.total}</strong>`:''}</div>
    ${show?stats(r.stats)+challenge(s.challenge):!open?`<p>${t('請等待教師公布答案。','Wait for your teacher to reveal the key.')}</p>`:''}
   </div></section>`
 }
 function personal(s){
  const card=s.card
  return `<section class="lr-panel lr-card">
   <div class="lr-between"><h1>${t('我的成績表','My scorecard')}</h1>${save(t('下載 PDF','Save PDF'),'card','primary')}</div>
   <div class="lr-result"><div><span>${e(card.alias)} · ${e(s.title)}</span>
    <h2>${card.total?pct(card.pct):t('全部為練習','Practice only')}</h2>
    <strong>${card.total?card.earned+' / '+card.total+t(' 分',' points')+'　'+t('名次 ','Rank ')+card.rank+' / '+card.ranked:t('自出題不排名。','Own questions do not contribute to rank.')}</strong>
    <p>${t('未答 ','Missed ')}${card.missed} · ${t('練習 ','Practice ')}${card.practice}</p></div>${draw(true)}</div>
    ${challenge(s.challenge)}<h2>${t('逐題回顧','Review each item')}</h2>
    ${card.items.map((it,i)=>{
     const q=it.question
     const long=ids=>ids.map(j=>letter(j)+'　'+e(q.options[j])).join(' · ')
     return `<article class="lr-review"><div class="lr-between"><b>Q${i+1}</b><strong>${it.own?t('練習','Practice'):it.earned+' / '+it.total}</strong></div>
      <h3>${e(q.stem)}</h3><p>${t('我的作答　','My answer　')}${long(it.picks)||empty()}</p><p class="lr-key">${t('正解　','Key　')}${long(q.key)}</p></article>`
    }).join('')}
   </section>`
 }
 function score(s){
  if(s.mine)return personal(s)
  const teacher=x.mode==='teacher',r=s.report
  return `<section class="lr-panel lr-card">
   <div class="lr-result"><div><span>${icon('star')} ${e(s.title)}</span><h1>${t('挑戰完成！','Challenge complete!')}</h1>
   <h2>${pct(r.average)}</h2><p>${r.average===null?t('這場只有練習題。','This game had only practice items.'):t('全班平均得分率','Mean player score')}</p></div>${draw(true)}</div>
   ${challenge(s.challenge)}
   <p class="lr-caption">${t('以每人可計分題目的得分率排名，同分並列。未答計零分。自出題只供練習，全部為練習者不排名。','Ranks use each player’s eligible score percentage. Ties share a rank. Misses earn zero. Own items are practice. Practice-only players are unranked.')}</p>
   ${teacher?`<div class="lr-between"><h2>${t('全班成績','Class results')}</h2><div class="lr-tools">${save(t('成績 PDF','Results PDF'),'standings','primary')}${btn('restart',t('重新收題','Reopen class'))}</div></div>
   <div class="lr-standings">${[...r.players].sort((a,b)=>(a.rank??Infinity)-(b.rank??Infinity)).map(p=>`<div><b>${p.rank?'#'+p.rank:'—'}</b><strong>${e(p.alias)}</strong><span>${p.total?p.earned+' / '+p.total:t('練習','Practice')}</span><b>${pct(p.pct)}</b></div>`).join('')}</div>`:''}
   <h2>${t('逐題表現','By question')}</h2>
   ${r.items.map((it,i)=>{
    const q=teacher?s.bank.find(o=>o.id===it.id).q:null
    return `<article class="lr-review"><div class="lr-between"><h3>Q${i+1}　${q?e(q.stem):''}</h3><strong>${pct(it.pct)}</strong></div>
     ${stats(it)}
     ${q?`<div class="lr-breakdown">${q.options.map((v,j)=>`<div class="${q.key.includes(j)?'lr-key':''}"><b>${letter(j)}</b><span>${e(v)}${q.key.includes(j)?t('　正解','　Key'):''}</span><strong>${it.eligible?it.choices[j]+' / '+it.eligible:'—'}</strong></div>`).join('')}</div>`:''}</article>`
   }).join('')}
  </section>`
 }
 return s=>s.phase==='done'?score(s):round(s)
}
