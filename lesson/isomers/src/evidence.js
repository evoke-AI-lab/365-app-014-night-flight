export const chemicalNote = {
  local:
    '高中化學先做異構體配對。教育局的補充說明以甲烷說明烷烴取代，較長碳鏈的一氯取代在這裏用作延伸。可請進度較快的小組解釋，為甚麼兩個位置會得到同一種連接。',
  heading: '方向改變了，還是連接方式改變了？',
  key: '分子表徵',
  gap: '同一個分子換了角度，平面式的支鏈也可能看起來不同。若只憑外形作答，學生會把重複畫法當作新結構。',
  method:
    '英國皇家化學學會整理的研究比較學生在分子圖、實物和符號之間來回配對的表現。能從一種表示法找到另一種表示法，未必能倒過來判斷。研究對象和題型與這裡的有機化學任務有別。',
  lab: '先轉動三維模型，不改任何鍵。開啟「原子對照」，在平面式指出相同的碳，再從平面式反過來找模型上的位置。以 2-甲基丁烷作延伸，試將不同位置的一個氫換成氯，預測哪些連接會重複。然後只改接一次，先預測是否出現新結構，再逐一核對每個原子與哪些碳原子相連。',
  check:
    '請學生找一對外形不同而連接相同的模型，逐個原子配對。再給一個外形相近、但連接不同的例子，說出第一處無法配對的位置。',
  boundary:
    '轉動視角不會改變連接。改接功能用來比較分子，沒有模擬化學反應。只比較連接不足以判別立體異構，請另用疊合比較。',
  links: [
    [
      'RSC Education · 教育研究',
      '學生在化學圖像與符號之間轉換的困難',
      'https://edu.rsc.org/education-research/students-struggle-with-multiple-representations/4011073.article',
    ],
    [
      'RSC Education · 教學實踐',
      '高中異構現象的教學建議',
      'https://edu.rsc.org/cpd/teaching-isomerism-at-post-16/4020424.article',
    ],
    [
      '教育局 · 化學課程補充說明',
      '烷烴取代反應以甲烷為例。較長碳鏈的比較屬延伸活動',
      'https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/science-edu/ref-and-resources/Supplementory_note_for_Chem_20180822_Chi.pdf#page=22',
    ],
    [
      'Roberts & Caserio · Chemistry LibreTexts',
      '2-甲基丁烷單氯取代的四種連接方式',
      'https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Basic_Principles_of_Organic_Chemistry_%28Roberts_and_Caserio%29/04%3A_Alkanes/4.06%3A_Practical_Halogenations_and_Problems_of_Selectivity',
    ],
    ['IUPAC · Gold Book', '結構異構的定義', 'https://goldbook.iupac.org/terms/view/C01285'],
    [
      'NIST Chemistry WebBook',
      '比較 2-甲基丁烷的相變數據',
      'https://webbook.nist.gov/cgi/cbook.cgi?ID=C78784&Mask=4',
    ],
    [
      'NIST Chemistry WebBook',
      '比較 2,2-二甲基丙烷的相變數據',
      'https://webbook.nist.gov/cgi/cbook.cgi?ID=C463821&Mask=4',
    ],
  ],
}
// All text below is fixed editorial content from this repository, never student data.
export function studyCard(note) {
  return `<article class="study-card">
 <section class="rIntro"><span>教學研究　/　${note.key}</span><h3>${note.heading}</h3><p>${note.gap}</p></section>
 <section><h4>研究做過甚麼</h4><p>${note.method}</p></section>
 <section><h4>香港課堂的用法</h4><p>${note.local}</p></section>
 <section><h4>課堂可以怎樣試</h4><p>${note.lab}</p></section>
 <section><h4>怎樣知道學生理解了</h4><p>${note.check}</p></section>
 <aside><strong>使用界線</strong>　${note.boundary}</aside>
 <section><h4>研究及資料來源</h4>
 ${note.links.map(([origin, title, url]) => `<a target="_blank" rel="noopener noreferrer" href="${url}"><b>${origin}</b><span>${title}</span><i aria-hidden="true">↗</i></a>`).join('')}
 <small>點選連結會開啟外部網站。以上課堂活動由 DD365 設計，學習效果仍待試教驗證。</small></section>
 </article>`
}

export function notebook(note, steps) {
  return `<div class="research-tabs" role="group" aria-label="手記內容">
  <button aria-pressed="true" data-chapter="background">教學研究</button>
  <button aria-pressed="false" data-chapter="controls">操作指南</button>
 </div><div data-part="background">${studyCard(note)}</div><div class="read-manual" hidden data-part="controls">${steps}</div>`
}
export function bindNotes(dialog) {
  const holder = dialog.querySelector('.research-tabs').parentElement
  for (const b of holder.querySelectorAll('[data-chapter]'))
    b.addEventListener('click', () => {
      for (const t of holder.querySelectorAll('[data-chapter]'))
        t.setAttribute('aria-pressed', String(b === t))
      for (const p of holder.querySelectorAll('[data-part]')) p.hidden = p.dataset.part !== b.dataset.chapter
      holder.scrollTop = 0
      if (dialog.scrollTop) dialog.scrollTop = 0
    })
  return dialog
}
