// icons: GripVertical ArrowUp ArrowDown SkipForward Undo2 Repeat2 ScanEye ArrowRight CirclePlay FileImage
import { $, $$, btn, ico, press, sheet, esc, paper, rect, label, dot, png, pointer, reduce } from '../ui.js'
import { trial, solution, allPaths, initial, faulty, glyph } from '../engines/flight.js'
import { inspectFlight, stepState, moved, comparison, stepMetric } from '../engines/breakpoint.js'
import { drawFlight } from '../engines/night.js'

const bright = '#9ef3db',
  soft = '#aec4e6',
  orange = '#ffce89',
  white = '#f8fbff'
const stepName = (n) => (n === -1 ? '移入前' : n === 0 ? '接觸時' : '執行第 ' + n + ' 行')
const count = (n) => n.toLocaleString('en-US')

function frameDraw(canvas, m, frame, n, fraction = n < 0 ? 0.11 : 1) {
  const step = frame.step
  const s = stepState(frame, Math.max(0, n))
  const prev = n <= 0 ? frame.frames[step - 1] : s
  const at = step - 1 + fraction
  return drawFlight(
    canvas,
    m,
    s,
    prev,
    fraction,
    frame.frames,
    at * 0.423 + 0.18 * Math.max(0, n),
    false,
    false,
    undefined,
    true,
  )
}

export function focusBadge(m, frames, want, index, auto) {
  const box = $('#breakDock')
  const fail = faulty(frames, want)
  const started = index > 0 && (!auto || index === frames.length - 1)
  box.hidden = !started
  if (!started) {
    box.innerHTML = ''
    return
  }
  const focus = fail > 0 && fail <= index ? fail : Math.min(index, want.length - 1)
  const active = frames[focus],
    target = want[focus]
  const [seen, ideal] = stepMetric(m, active, target)
  const mismatch = fail === focus
  box.dataset.index = focus
  box.classList.toggle('offCourse', mismatch)
  const note = mismatch ? '首個差異　·　第 ' + focus + ' 格' : '第 ' + focus + ' 格　·　結果相符'
  const state = mismatch ? '實際 ' + seen + '　/　預期 ' + ideal : seen
  box.innerHTML = `<div class="breakRead"><b>${note}</b><span>${state}</span></div>${btn('inspectFlight', '拆解這一格', 'ScanEye', 'small')}`
}

function proofImage(m, tape, old, edit, study) {
  const { a, b, step, goal, correct, pass } = study
  const h = 1010 + edit.length * 106,
    w = 1580
  const c = paper(w, h)
  rect(c, 0, 0, w, h, 0, '#09182e')
  label(c, 'DD365   /   014      夜航紙鳥　　' + m.id, 52, 60, 30, bright)
  label(c, '第 ' + step + ' 格　' + m.name, 50, 137, 52, white)
  label(c, '三條航線　' + pass + ' / 3 通過', w - 50, 132, 32, bright, 'right')
  const raw = paper(1, 1).canvas
  frameDraw(raw, m, b, -1)
  c.save()
  c.beginPath()
  c.roundRect(50, 206, 814, 478, 26)
  c.clip()
  c.drawImage(raw, 50, 206, 814, 478)
  c.restore()
  label(c, '進入第 ' + step + ' 格前', 54, 723, 24, soft)
  label(c, '飛行指令　' + [...tape].map((t) => glyph[t]).join('  '), w - 52, 722, 26, soft, 'right')
  label(c, '這一格碰到', 913, 244, 28, soft)
  label(c, b.objects, 913, 307, 40, white)
  const fact = (name, str, y, col) => {
    label(c, name, 917, y, 30, soft)
    label(c, str, 1513, y, 32, col, 'right', 710, 440)
  }
  const values = comparison(m, a.current, b.current, goal)
  fact('修改前', values[0], 406, orange)
  fact('修改後', values[1], 478, bright)
  fact('任務要求', values[2], 550, white)
  label(c, correct ? '這一格的狀態相符' : '這一格仍有差異', 916, 640, 39, correct ? bright : orange)
  for (const [j, fr] of [a, b].entries()) {
    const x = 50 + 750 * j,
      col = j ? bright : orange
    const top = 802
    label(c, j ? '修改後的執行次序' : '修改前的執行次序', x, top, 34, col)
    for (const [i, row] of fr.rows.entries()) {
      const y = top + 48 + 106 * i
      rect(c, x, y, 726, 96, 16, row.skipped ? '#45263a' : row.hit ? '#1a3454' : '#10223c')
      dot(c, x + 38, y + 47, 21, '#0b1930')
      label(c, i + 1, x + 38, y + 47, 24, col, 'center', 680)
      label(c, row.event + '　' + row.description, x + 86, y + 28, 26, white, 'left', 660, 613)
      label(
        c,
        row.result,
        x + 86,
        y + 68,
        24,
        row.skipped ? '#ffb390' : row.hit ? bright : soft,
        'left',
        540,
        623,
      )
    }
  }
  const r1 = allPaths(m, old),
    r2 = allPaths(m, edit)
  label(
    c,
    '九格指令共 ' +
      count(r2.total) +
      ' 組。與任務要求不符的組合由 ' +
      count(r1.bad) +
      ' 組變為 ' +
      count(r2.bad) +
      ' 組。',
    52,
    h - 84,
    28,
    white,
  )
  label(
    c,
    '只比較本關的行數、分數、生命值、星星、護盾和停止時機。提前結束後的多餘指令仍計入總數。',
    52,
    h - 38,
    24,
    soft,
  )
  return c.canvas
}

// Pointer drag and buttons share one move operation. The drag only starts on
// the dedicated grip, leaving the rest of the list available for touch scrolling.
export function grip(list, switched) {
  const rows = () => $$('[data-grip-row]', list)
  for (const [from, handle] of $$('[data-grip]', list).entries()) {
    pointer(
      handle,
      (e) => {
        const all = rows(),
          row = all[from]
        row.classList.add('lifting')
        return { all, row, from, to: from, y: e.clientY, boxes: all.map((t) => t.getBoundingClientRect()) }
      },
      (e, t) => {
        const dy = e.clientY - t.y
        const mid = t.boxes[from].y + t.boxes[from].height * 0.5 + dy
        let best = Infinity
        for (const [i, b] of t.boxes.entries()) {
          const distance = Math.abs(mid - b.y - b.height * 0.5)
          if (distance < best) {
            best = distance
            t.to = i
          }
        }
        for (const [i, row] of t.all.entries()) row.classList.toggle('toHere', i !== from && t.to === i)
        t.row.style.transform = 'translateY(' + dy + 'px) rotate(.8deg)'
      },
      (e, t) => {
        for (const el of t.all) {
          el.classList.remove('lifting', 'toHere')
          el.style.removeProperty('transform')
        }
        if (e.type === 'pointerup' && t.to !== from) switched(from, t.to)
      },
    )
  }
}

export function examine(m, rules, tape, at, apply) {
  let program = structuredClone(rules),
    baseline = structuredClone(rules)
  // On re-opening an already successful program, retain the original bug as a reference.
  const initialTrial = trial(m, initial(m), tape),
    target = trial(m, solution(m), tape)
  if (faulty(trial(m, rules, tape), target) < 0 && faulty(initialTrial, target) === at) baseline = initial(m)
  const d = sheet(
    '拆解第 ' + at + ' 格　·　' + m.name,
    `<div class="hangar">
 <div class="frameViewer">
   <div class="frameStage"><canvas id="incident" role="img"></canvas>
    <div class="frameShade"><span id="incidentTime"></span><b id="contactNames"></b></div></div>
   <div class="scrub">${btn('slow', '慢鏡重播', 'Play', 'primary')}<div id="playRows"></div></div>
   <div class="frameFacts" id="frameFacts"></div>
 </div>
 <div class="codeBench">
   <div class="between"><b>由上而下執行</b>${btn('startOver', '復原', 'Undo2', 'small')}</div>
   <p class="benchHint">拖動左方把手或按箭嘴調動次序。選擇第幾行，查看執行後的狀態。</p>
   <div id="trialRules"></div>
   <div id="whyNow" role="status"></div>
 </div></div>`,
    btn('recordDiff', '下載對照圖', 'FileImage') + btn('keepFix', '套用並驗證', 'Check', 'primary'),
    'hangarSheet',
  )
  const pick = (k) => $('[data-act="' + k + '"]', d)
  const can = $('#incident', d),
    rail = $('#playRows', d),
    list = $('#trialRules', d),
    changes = []
  let study,
    n = -1,
    anim = 0,
    moving = false
  const slow = pick('slow')
  const still = () => {
    cancelAnimationFrame(anim)
    moving = false
    $('span', slow).textContent = '慢鏡重播'
    press(slow, false)
  }
  function details(frame = n, paint = true) {
    const { a, b, step, goal, pass, correct, fail } = study
    n = frame
    const row = b.rows[n - 1]
    $('#incidentTime', d).textContent = stepName(n)
    $('#contactNames', d).textContent = b.objects
    can.setAttribute('aria-label', '第 ' + step + ' 格。' + stepName(n) + '。' + (row?.result || b.objects))
    if (paint) frameDraw(can, m, b, n)
    $$('[data-row]', rail).forEach((t) => press(t, +t.dataset.row === n))
    $$('.repair', list).forEach((t, i) => t.classList.toggle('consider', i === n - 1))
    const facts = $('#frameFacts', d)
    const values = comparison(m, a.current, b.current, goal)
    facts.innerHTML = ['修改前', '目前結果', '任務要求']
      .map((key, i) => `<div><small>${key}</small><b>${values[i]}</b></div>`)
      .join('')
    const result = $('#whyNow', d)
    result.classList.toggle('passed', correct)
    const msg =
      fail < 0
        ? '這條航線逐格相符。'
        : fail === step
          ? '這一格仍與預期不同。'
          : '最先出現差異的是第 ' + fail + ' 格。'
    result.innerHTML = `<b>${msg}　${pass} / 3 通過</b><small>${row ? '第 ' + n + ' 行　' + row.result : n < 0 ? '先看紙鳥進入這一格前的情況。' : '已記下碰到的物件，尚未執行規則。'}</small>`
  }
  function refresh(show = -1) {
    still()
    study = inspectFlight(m, baseline, program, tape, at)
    const { b, step } = study
    d.querySelector('header h2').textContent = '拆解第 ' + step + ' 格　·　' + m.name
    rail.innerHTML = Array.from(
      { length: b.rows.length + 2 },
      (_, j) =>
        `<button data-row="${j - 1}" aria-label="${stepName(j - 1)}">${j ? (j === 1 ? '入' : j - 1) : ico('ArrowRight', 16)}</button>`,
    ).join('')
    for (const t of $$('button', rail))
      t.onclick = () => {
        still()
        details(+t.dataset.row)
      }
    list.innerHTML = b.rows
      .map(
        (
          r,
          j,
        ) => `<div class="repair ${r.skipped ? 'wasSkipped' : r.hit ? 'ran' : 'missed'}" data-grip-row="${j}">
    <span class="handle" data-grip="${j}" aria-hidden="true">${ico('GripVertical', 19)}</span>
    <div class="op"><span>${j + 1}　${r.event}</span>
    ${r.choices.length === 1 ? '<b>' + r.description + '</b>' : `<select data-fix="${j}" aria-label="第 ${j + 1} 行，${r.event}">${r.choices.map((key, i) => `<option value="${i}" ${i === r.choice ? 'selected' : ''}>${esc(key)}</option>`).join('')}</select>`}
    <small>${r.result}</small></div><div class="bump">
      ${btn('fixUp', '第 ' + (j + 1) + ' 行上移', 'ChevronUp', 'square', `data-k="${j}" ${j ? '' : 'disabled'}`)}
      ${btn('fixDown', '第 ' + (j + 1) + ' 行下移', 'ChevronDown', 'square', `data-k="${j}" ${j + 1 === b.rows.length ? 'disabled' : ''}`)}
    </div></div>`,
      )
      .join('')
    for (const t of $$('[data-fix]', list))
      t.onchange = () => {
        changes.push(structuredClone(program))
        if (changes.length > 48) changes.shift()
        program[+t.dataset.fix][1] = Number(t.value)
        refresh(program.length)
      }
    for (const t of $$('.bump button', list))
      t.onclick = () => switchOrder(+t.dataset.k, +t.dataset.k + (t.dataset.act === 'fixUp' ? -1 : 1))
    grip(list, switchOrder)
    pick('startOver').disabled = !changes.length
    details(show)
  }
  function switchOrder(i, j) {
    changes.push(program)
    program = moved(program, i, j)
    if (changes.length > 48) changes.shift()
    refresh(program.length)
  }
  pick('startOver').onclick = () => {
    if (changes.length) {
      program = changes.pop()
      refresh(program.length)
    }
  }
  slow.onclick = () => {
    if (moving) {
      still()
      details(n)
      return
    }
    moving = true
    press(slow, true)
    $('span', slow).textContent = '暫停'
    const zero = performance.now()
    details(-1)
    let last = 0
    function tick(now) {
      if (!moving || !d.open) return
      const t = now - zero
      if (t < 1150) {
        if (now - last > 1000 / 36) {
          frameDraw(can, m, study.b, -1, reduce() ? 0.11 : 0.06 + (0.94 * t) / 1150)
          last = now
        }
      } else {
        const s = Math.floor((t - 1150) / 880)
        if (s > program.length) {
          still()
          return
        }
        if (s !== n) details(s)
      }
      anim = requestAnimationFrame(tick)
    }
    anim = requestAnimationFrame(tick)
  }
  pick('keepFix').onclick = () => {
    still()
    d.close()
    apply(program, study.step)
  }
  pick('recordDiff').onclick = () => {
    still()
    details(n)
    png('夜航紙鳥-' + m.id + '-第' + study.step + '格-除錯', proofImage(m, tape, baseline, program, study))
  }
  const pause = () => {
    if (document.hidden && moving) {
      still()
      details(n)
    }
  }
  document.addEventListener('visibilitychange', pause)
  d.addEventListener(
    'close',
    () => {
      still()
      document.removeEventListener('visibilitychange', pause)
    },
    { once: true },
  )
  refresh()
}
