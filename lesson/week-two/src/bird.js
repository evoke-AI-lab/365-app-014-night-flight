// icons: Bug Code2 Gamepad2 ChevronUp ChevronDown Redo Waypoints Bird ListChecks Blocks Flag StepForward MoveUpRight MoveDownRight
import {
  $,
  $$,
  ico,
  btn,
  tabs,
  sheet,
  shell,
  tasks,
  board,
  taskId,
  esc,
  clamp,
  press,
  reduce,
  say,
  shareImage,
  download,
} from './ui.js'
import {
  getMission,
  missions,
  trial,
  solution,
  initial,
  validRules,
  validTape,
  tests,
  faulty,
  allPaths,
  prediction,
  names,
  glyph,
} from './engines/flight.js'
import { focusBadge, grip, examine } from './labs/hangar.js'
import { moved } from './engines/breakpoint.js'
import { drawFlight } from './engines/night.js'
let forecast = null,
  exam = null,
  onboard = false
let mission,
  program,
  tape,
  route,
  frames,
  want,
  index,
  manual,
  tab,
  auto = false,
  raf,
  savedRules = null,
  custom = ''
const key = (k) => $('[data-act="' + k + '"]'),
  view = () => $('#flyView')
const body = `<div class="lead"><div><span class="kicker" id="bTitle"></span><h2 id="puzzle"></h2></div>${btn('manual', '自己飛', 'Gamepad2')}</div>
<div class="work">
<section class="cockpit">
<div class="flightStage">
<canvas id="flight" tabindex="0" aria-label="維港紙鳥。按「自己飛」後，用上、下、右方向鍵選擇下一步。"></canvas>
<div class="player">${btn('play', '試飛', 'Play', 'primary')}${btn('prev', '上一格', 'StepBack', 'square')}<input type="range" class="flex" min="0" max="9" id="frame" aria-label="飛行格數"><span id="frameNo"></span>${btn('next', '下一格', 'StepForward', 'square')}</div></div>
<div id="breakDock" hidden></div><div class="reel" id="tape"></div>
<div id="keys" class="keypad" hidden>${btn('fly', '升高', 'MoveUpRight', 'soft', 'data-k="u"')}${btn('fly', '直飛', 'ArrowRight', 'soft', 'data-k="."')}${btn('fly', '下降', 'MoveDownRight', 'soft', 'data-k="d"')}${btn('erase', '退一步', 'Undo2', 'square', 'id="undoMove"')}</div>
<div class="flightFoot"><div id="report" class="traceLine"></div><div id="cameraSwitch" hidden>${tabs(
  [
    ['map', '格線'],
    ['ride', '跟飛'],
  ],
  'map',
  'viewBird',
)}</div></div>
</section>
<aside class="side card">
<div class="tabBox">${tabs(
  [
    ['trace', '逐格查看'],
    ['edit', '改規則'],
    ['test', '試航線'],
  ],
  'trace',
  'tab',
)}${btn('hint', '提示', 'Lightbulb', 'square')}</div>
<div id="routeIntro"><span class="kicker">任務</span><p id="flyInfo"></p></div>
<div id="flyView"></div></aside>
</div>
<p class="footnote">${ico('Info', 15)}每按一次向前一格。先按方向移動，再檢查同一格內碰到的物件，最後由上而下執行規則。終點是第 9 格。</p>`
function load(id) {
  stop()
  forecast = exam = null
  mission = getMission(id)
  program = initial(mission)
  savedRules = null
  tape = mission.tests[0][1]
  index = 0
  route = 0
  tab = 'trace'
  manual = false
  custom = ''
  refresh()
}
function refresh() {
  if (forecast?.tag !== tag()) forecast = null
  if (exam?.tag !== tag()) exam = null
  frames = trial(mission, program, tape)
  want = trial(mission, solution(mission), tape)
  index = clamp(index, 0, frames.length - 1)
  draw()
}
function stateTxt(r) {
  return (
    r.score +
    ' 分 · ' +
    r.hearts +
    ' 心' +
    (mission.id === 'B06' ? ' · ' + r.shield + ' 盾' : '') +
    (r.end ? ' · ' + r.end : '')
  )
}
function diff(now, target) {
  if (!now || !target) return '預期步數不同'
  const details = [
    ['score', '分數'],
    ['hearts', '生命值'],
    ['shield', '護盾'],
    ['y', '從上數的行數'],
    ['stars', '已收星星'],
    ['end', '狀態'],
  ]
  return details
    .flatMap(([k, t]) => {
      const fmt = (a) => (k === 'y' ? a + 1 : k === 'end' ? a || '繼續飛' : a)
      return now[k] === target[k] ? [] : [t + '應為 ' + fmt(target[k]) + '，實際 ' + fmt(now[k])]
    })
    .join('。')
}
function tracePanel() {
  const s = frames[index],
    why = diff(s, want[index]),
    last = index === frames.length - 1
  const title = !index
    ? '第 0 格　準備起飛'
    : '第 ' + index + ' 格　' + (s.hits.length ? s.hits.map((k) => names[k]).join(' ＋ ') : '沒有碰到物件')
  view().innerHTML = `<div class="between"><h3>${title}</h3>${index ? '<span class="pulse">' + s.score + ' 分</span>' : ''}</div>
${
  index
    ? `<div class="steprow">${s.trace.length ? s.trace.map((r, i) => `<div data-k="${r.k}" class="runrow ${r.skipped ? 'skipped' : ''}"><span class="number">${program.findIndex((a) => a[0] === r.k) + 1}</span><div><b>${r.rule}</b><small>${r.result}</small></div></div>`).join('') : '<p class="muted">這一格沒有觸發規則。請繼續下一格。</p>'}</div>`
    : `<p class="muted beforeBird">${manual ? '按「升高」、「直飛」或「下降」，自行選擇航線。' : '先預測，再試飛。紙鳥會在首個與預期不同的格子停下。'}</p>`
}
${why ? `<p class="noticeBox">${why}。${faulty(frames, want) > 0 && faulty(frames, want) !== index ? '試返回第一個出錯的位置。' : ''}</p>` : last && s.end ? '<p class="noticeBox pass">這一格的結果符合任務要求。其他航線也能通過測試嗎？</p>' : ''}
${!index && tape ? briefProgram() : ''}${forecast ? reveal(last) : ''}`
}
function editPanel() {
  view().innerHTML = `<p class="muted">拖動左方把手或使用箭嘴移動積木。每一格都從最上面開始執行。</p>
<div class="steprow">${program
    .map(([k, sel], i) => {
      const r = mission.rows.find((v) => v.key === k)
      return `<div class="runrow" data-grip-row="${i}" data-k="${k}"><span class="number handle" data-grip="${i}">${i + 1} ${ico('GripVertical', 15)}</span><div class="flex"><small>${r.event}</small>
${r.choices.length === 1 ? '<b>' + r.choices[0] + '</b>' : `<select aria-label="${r.event}第${i + 1}行" data-action="${i}">${r.choices.map((x, j) => `<option value="${j}" ${j === sel ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`}</div>
<div class="updown">${btn('raise', '第 ' + (i + 1) + ' 行上移', 'ChevronUp', 'square icon-sm', `data-k="${i}" ${i ? '' : 'disabled'}`)}${btn('lower', '第 ' + (i + 1) + ' 行下移', 'ChevronDown', 'square icon-sm', `data-k="${i}" ${i === program.length - 1 ? 'disabled' : ''}`)}</div></div>`
    })
    .join('')}</div>
<div class="btnrow">${btn('retry', '重飛這條航線', 'Play', 'primary')}${btn('tab', '三線驗證', 'ListChecks', '', 'data-k="test"')}</div>
<div class="between">${btn('undo', '復原改動', 'Undo2', 'quiet small', savedRules ? '' : 'disabled')}${btn('original', '原本規則', 'RotateCcw', 'quiet small')}</div>`
  grip(view(), swap)
  $$('[data-action]', view()).forEach(
    (s) =>
      (s.onchange = () => {
        mark()
        program[+s.dataset.action][1] = +s.value
        refresh()
      }),
  )
}
function diagnostic() {
  const suite = tests(mission, program)
  const successes = suite.filter((r) => r.fail === -1).length
  view().innerHTML = `<div class="between"><h3>三條測試航線</h3><span class="pulse">${successes} / 3 通過</span></div>
<div class="testbox">${suite.map(({ name, fail, actual, want }, j) => `<button data-act="loadRoute" data-k="${j}" aria-pressed="${route === j && !manual}"><span><b>${j + 1}　${name}</b><small class="${fail < 0 ? 'green' : 'kAlert'}">${fail < 0 ? '每一格吻合' : '第 ' + fail + ' 格　' + diff(actual[fail], want[fail])}</small></span>${ico(fail < 0 ? 'Check' : 'ScanSearch')}</button>`).join('')}</div>
${successes === 3 ? `<div class="noticeBox pass"><b>三條航線都過關。</b><br>${mission.why}</div>` : '<p class="muted">按未通過測試的航線，跳至第一個與預期不同的位置。</p>'}
<div class="btnrow">${btn('tab', '返回修改規則', 'Blocks', '', 'data-k="edit"')}${successes === 3 ? btn('nextLevel', mission === missions.at(-1) ? '再挑戰' : '下一關', 'ArrowRight', 'primary') : btn('firstError', '查看首個錯誤', 'Bug', 'primary')}</div>
<div id="audit">${showExam()}</div>`
}
function panel() {
  $$('[data-act=tab]').forEach((b) => press(b, b.dataset.k === tab))
  if (tab === 'edit') editPanel()
  else if (tab === 'test') diagnostic()
  else tracePanel()
}
function draw(paint = true) {
  const r = frames[index],
    end = index === frames.length - 1
  $('#bTitle').textContent = mission.id + '　/　' + mission.name
  $('#puzzle').textContent = mission.question
  $('#flyInfo').textContent = mission.brief
  $('#keys').hidden = !manual
  press(key('manual'), manual)
  $('span', key('manual')).textContent = manual ? '示例航線' : '自己飛'
  key('manual').setAttribute('aria-label', manual ? '示例航線' : '自己飛')
  key('play').innerHTML =
    ico(auto ? 'Pause' : 'Play') +
    '<span>' +
    (auto ? '暫停' : !index ? '試飛' : end ? '重播' : '繼續') +
    '</span>'
  key('play').setAttribute('aria-label', auto ? '暫停' : '試飛或重播')
  key('play').disabled = !tape.length
  key('prev').disabled = !index
  key('next').disabled = end
  key('erase').disabled = !index
  $$('[data-act=fly]').forEach((b) => (b.disabled = !!r.end))
  $('#frame').max = frames.length - 1
  $('#frame').value = index
  $('#frameNo').textContent = index + ' / ' + (frames.length - 1)
  const fail = faulty(frames, want)
  $('#tape').innerHTML = Array.from({ length: 9 }, (_, i) =>
    btn(
      'frame',
      '第 ' + (i + 1) + ' 格 ' + (glyph[tape[i]] || '未飛'),
      '',
      `${index === i + 1 ? 'active' : ''} ${fail === i + 1 && !auto && (end || tab === 'test') ? 'fail' : ''}`,
      `data-k="${i + 1}" ${i >= frames.length - 1 ? 'disabled' : ''}`,
    ),
  ).join('')
  $$('#tape button').forEach(
    (b, i) =>
      (b.innerHTML = `<small>${i + 1}</small>${ico({ u: 'MoveUpRight', d: 'MoveDownRight', '.': 'ArrowRight' }[tape[i]] || 'Minus', 17)}`),
  )
  $('#report').innerHTML =
    `<strong>${manual ? '自訂航線' : mission.tests[route][0]}</strong><span>${index ? stateTxt(r) : manual ? '按方向鍵飛一格。' : '按任一格跳至該處查看。'}</span>`
  $('.work').dataset.currentTab = tab
  $('.work').classList.toggle('preflight', !manual && !index && !!tape.length && !auto)
  $('.work').classList.toggle('inflight', !!index)
  focusBadge(mission, frames, want, index, auto)
  panel()
  if (paint) drawFrame()
}
function drawFrame() {
  const r = frames[index]
  const stage = drawFlight($('#flight'), mission, r, r, 1, frames, index * 0.423, true, onboard, drawFrame)
  $('#cameraSwitch').hidden = !stage
  for (const b of $$('[data-act="viewBird"]')) press(b, b.dataset.k === (onboard ? 'ride' : 'map'))
}
function stop() {
  if (auto) {
    auto = false
    cancelAnimationFrame(raf)
    draw()
  }
}
function animate() {
  if (auto) {
    stop()
    return
  }
  if (frames.length < 2) return
  if (index === frames.length - 1) index = 0
  tab = 'trace'
  auto = true
  draw()
  let start = performance.now(),
    step = 432
  function go(t) {
    if (!auto) return
    const f = clamp((t - start) / step, 0, 1),
      s = frames[index + 1]
    if (!s) {
      stop()
      return
    }
    drawFlight(
      $('#flight'),
      mission,
      s,
      frames[index],
      reduce() ? (f > 0.84 ? 1 : 0) : f,
      frames,
      (index + f) * 0.423,
      false,
      onboard,
    )
    if (f === 1) {
      index++
      start = t
      if (index === frames.length - 1 || (index === faulty(frames, want) && !forecast)) {
        auto = false
        draw()
        return
      }
      draw(false)
    }
    raf = requestAnimationFrame(go)
  }
  raf = requestAnimationFrame(go)
}
function jump(i) {
  stop()
  index = clamp(Number(i), 0, frames.length - 1)
  tab = 'trace'
  draw()
}
function mark() {
  savedRules = structuredClone(program)
}
function swap(i, j) {
  if (j < 0 || j >= program.length) return
  mark()
  program = moved(program, i, j)
  refresh()
}
function testRoute(i) {
  stop()
  manual = false
  route = +i
  tape = mission.tests[route][1]
  tab = 'trace'
  const test = tests(mission, program)[route]
  index = test.fail < 0 ? test.actual.length - 1 : test.fail
  refresh()
}
function fly(k) {
  stop()
  if (!manual) {
    manual = true
    custom = ''
    index = 0
  } else if (frames[index].end) return
  tab = 'trace'
  tape = custom = custom.slice(0, index) + k
  index = tape.length
  refresh()
}
function script() {
  return program
    .map(([k, i], j) => {
      const r = mission.rows.find((r) => r.key === k)
      return j + 1 + '　' + r.event + '　' + r.choices[i]
    })
    .join('\n')
}
function logbook() {
  const out = [
    '夜航紙鳥   ' + mission.id + '  ' + mission.name,
    mission.brief,
    '',
    '規則',
    script(),
    '',
    '輸入   ' + [...tape].map((k) => glyph[k]).join(' '),
  ]
  for (const f of frames.slice(1))
    out.push('第 ' + f.x + ' 格　' + stateTxt(f), ...f.trace.map((r) => '    ' + r.rule + '　' + r.result))
  out.push(
    '',
    '三線驗證',
    ...tests(mission, program).map(
      (r) =>
        r.name +
        '　' +
        (r.fail === -1 ? '通過' : '第 ' + r.fail + ' 格　' + diff(r.actual[r.fail], r.want[r.fail])),
    ),
  )
  if (forecast) out.push('', '預測', revealText(true))
  if (exam) out.push('', '全部九格指令', auditText())
  download(mission.id + '-飛行紀錄.txt', out.join('\n'), 'text/plain;charset=utf-8')
}
shell({
  body,
  before: stop,
  draw: () => load(taskId()),
  demo: [
    'B01',
    (actions) => {
      index = faulty(frames, want)
      if (index < 1) {
        index = 0
        return
      }
      draw()
      actions.inspectFlight()
    },
  ],
  listName: '選擇關卡',
  choices: () =>
    tasks(
      '紙鳥除錯',
      missions.map((m) => [m.id, m.name, m.question]),
      mission.id,
      load,
    ),
  project: () =>
    board(mission.id, mission.question, '試飛一次，圈出第一個與預期不同的位置。修改規則後，再測試三條航線。'),
  actions: {
    viewBird(k) {
      onboard = k === 'ride'
      draw(!auto)
      for (const b of $$('[data-act="viewBird"]')) press(b, b.dataset.k === k)
    },
    predict() {
      const entry = $('#expected')
      if (!entry.reportValidity()) return
      forecast = { value: Number(entry.value), tag: tag() }
      animate()
    },
    inspectFlight() {
      stop()
      const at = +$('#breakDock').dataset.index
      if (!at) return
      examine(mission, program, tape, at, (modified, at) => {
        if (JSON.stringify(program) !== JSON.stringify(modified)) {
          mark()
          program = structuredClone(modified)
        }
        index = at
        tab = 'test'
        refresh()
      })
    },
    audit() {
      exam = { ...allPaths(mission, program), tag: tag() }
      $('#audit').innerHTML = showExam()
    },
    counter(k) {
      if (!exam?.first) return
      const example = k ? exam.failures[+k - 1]?.example : exam.first
      if (!example) return
      stop()
      manual = true
      tab = 'trace'
      custom = tape = example
      index = tape.length
      refresh()
    },
    play: animate,
    prev() {
      jump(index - 1)
    },
    next() {
      jump(index + 1)
    },
    frame: jump,
    fly,
    manual() {
      stop()
      manual = !manual
      tab = 'trace'
      index = 0
      tape = manual ? custom : mission.tests[route][1]
      if (manual) index = tape.length
      refresh()
    },
    erase() {
      stop()
      custom = tape = custom.slice(0, Math.max(0, index - 1))
      index = tape.length
      refresh()
    },
    tab(k) {
      stop()
      tab = k
      draw()
    },
    hint() {
      stop()
      sheet(
        '提示　' + mission.name,
        `<p><b>任務</b>　${mission.brief}</p><p>${mission.hint}</p><p class="subtle">按「試航線」，再選擇未通過測試的一條。畫面會跳至出錯的方格。留意錯誤來自數值還是執行次序。</p>`,
      )
    },
    raise: (k) => swap(+k, +k - 1),
    lower: (k) => swap(+k, +k + 1),
    undo() {
      if (!savedRules) return
      ;[program, savedRules] = [savedRules, program]
      refresh()
    },
    original() {
      mark()
      program = initial(mission)
      refresh()
    },
    retry() {
      if (!tape) {
        manual = false
        tape = mission.tests[route][1]
        refresh()
      }
      index = 0
      animate()
    },
    firstError() {
      testRoute(
        Math.max(
          0,
          tests(mission, program).findIndex((x) => x.fail >= 0),
        ),
      )
    },
    loadRoute: testRoute,
    nextLevel() {
      load(missions[(missions.indexOf(mission) + 1) % missions.length].id)
    },
  },
  save: () => ({ id: mission.id, program, index, manual, route, custom }),
  load: (o) => {
    const m = getMission(o.id)
    if (
      m.id !== o.id ||
      !validRules(m, o.program) ||
      typeof o.manual !== 'boolean' ||
      !Number.isInteger(o.route) ||
      !m.tests[o.route] ||
      !validTape(o.custom) ||
      !Number.isInteger(o.index) ||
      o.index < 0 ||
      o.index > 9
    )
      throw Error()
    stop()
    forecast = exam = null
    mission = m
    program = o.program
    index = o.index
    manual = o.manual
    route = o.route
    custom = o.custom
    tape = manual ? custom : m.tests[route][1]
    tab = 'trace'
    savedRules = null
    refresh()
  },
  outputs: () => [
    ['逐格飛行紀錄', 'TXT · 規則、按鍵、得分和三條航線的測試結果', 'FileText', logbook],
    [
      '截取這一格',
      'PNG · 目前遊戲畫面及分數',
      'Image',
      () =>
        shareImage(
          $('#flight'),
          mission.id + '   ' + mission.name + '　/　第 ' + index + ' 格',
          stateTxt(frames[index]),
        ),
    ],
  ],
  help: [
    [
      '拆解一格',
      '直接試飛時，紙鳥會在首個與預期不同的格子停下。按「繼續」可完成其餘航程。填寫預測後試飛則先飛完整條航線，方便核對預測。按「拆解這一格」重播接觸物件和執行各行程式的過程。',
    ],
    [
      '先試改，再套用',
      '拆解畫面中，箭嘴表示移入之前，「入」表示記下碰到的物件，數字表示執行至指定行。選擇條件、拖動把手或按箭嘴調換積木，觀察修改前後的結果。按「下載對照圖」記下前後規則和全部九格指令的檢查結果。按「套用並驗證」才會套用改動。',
    ],
    [
      '哪一格最先出錯？',
      '在「試航線」按「驗證九格組合」。每條有差異的指令組合只歸入第一次出錯的格數。按其中一個數字，即可重播一條到該格為止的例子。',
    ],
    [
      '先讀程式，後試飛',
      '在第 0 格預測現有程式的執行結果。填入數字，再按「預測後試飛」。飛行結束後，比較預測、實際結果和任務要求。按「跟飛」從紙鳥後方觀察航線，再切換至「格線」，逐格找出規則出錯的位置。',
    ],
    [
      '飛一次',
      '按「試飛」，紙鳥會逐格向前飛行。按「自己飛」，用「升高」、「直飛」和「下降」自訂航線。電腦也可使用上、右、下方向鍵。返回前一格即可改變航線。紙鳥只可在第 1 至第 5 行飛行。',
    ],
    [
      '逐格重播',
      '拖動左方的進度條可返回較早的方格。紙鳥先按方向移到下一格，記錄同時碰到的物件，再執行積木。「結束本局」會略過其後的積木。',
    ],
    [
      '驗證',
      '每關有三條測試航線，逐格比較分數、行數、生命值、護盾和停止時機。通過測試只代表這三條航線正確。「驗證九格組合」會檢查 3⁹ 組指令。若不同的起始步驟達到相同狀態，系統會合併計算。提早結束後的無效按鍵仍計入組合。系統只比較本關指定的可見狀態，程式無須逐字相同。',
    ],
    [
      '繳交習作',
      '匯出 TXT 檔案可保留規則、逐步變化和測試結果。使用工作檔即可重播和修改程式。所有規則只在本模擬器內執行。',
    ],
  ],
})
$('#frame').oninput = (e) => jump(+e.target.value)
window.addEventListener('keydown', (e) => {
  if (
    $('dialog[open]') ||
    e.target.closest('button,select,input,textarea') ||
    e.ctrlKey ||
    e.altKey ||
    e.metaKey
  )
    return
  if (['ArrowUp', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
    e.preventDefault()
    fly({ ArrowUp: 'u', ArrowRight: '.', ArrowDown: 'd' }[e.key])
  }
  if (e.key === ' ') {
    e.preventDefault()
    animate()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})

function tag() {
  return JSON.stringify([mission.id, program, tape])
}
function briefProgram() {
  if (auto) return ''
  const { label } = prediction(mission, frames)
  return `<section class="readBird"><b>按目前的次序閱讀</b><ol>${program
    .map(([key, i]) => {
      const z = mission.rows.find((r) => r.key === key)
      return `<li><small>${z.event}</small><strong>${z.choices[i]}</strong></li>`
    })
    .join(
      '',
    )}</ol><label for="expected">${label}</label><div class="predictRow"><input id="expected" inputmode="numeric" type="number" step="1" required min="-9" max="999" placeholder="預測結果" value="${forecast?.value ?? ''}">${btn('predict', '預測後試飛', 'Play', 'primary')}</div></section>`
}
function revealText(show) {
  const spec = prediction(mission, frames),
    goal = prediction(mission, want)
  return (
    '你的預測為 ' +
    forecast.value +
    spec.unit +
    (show ? '　·　實際 ' + spec.answer + spec.unit + '　·　任務 ' + goal.answer + spec.unit : '')
  )
}
function reveal(last) {
  if (!index && !auto) return ''
  return `<p class="noticeBox ${last && prediction(mission, frames).answer === forecast.value ? 'pass' : ''}">${revealText(last)}</p>`
}
function auditText() {
  const r = exam
  return r.bad
    ? '在 19,683 組指令中，有 ' +
        r.bad.toLocaleString('en-US') +
        ' 組與預期不符。最早出現在第 ' +
        r.first.length +
        ' 格。請重播這條航線。'
    : '19,683 組指令的結果逐格相符。結論只適用於本關的地圖、九格長度和指定狀態。'
}
function showExam() {
  if (!exam)
    return `<p>${tests(mission, program).every((r) => r.fail === -1) ? '三條航線都通過了測試。其他航線的結果是否也符合預期？' : '還有航線未通過。所有九格指令中，哪些最先出現差異？'}</p>${btn('audit', '驗證九格組合', 'Waypoints', 'stretch')}`
  return `<div class="noticeBox ${exam.bad ? '' : 'pass'}"><b>${auditText()}</b>${exam.bad ? btn('counter', '重播反例　' + [...exam.first].map((c) => glyph[c]).join(' '), '', 'dark stretch') : ''}</div>${exam.bad ? failureRows(exam) : ''}<small>每格有三個指令，相同狀態會合併計算。碰到邊界或提早停止時，不同指令也可能產生相同航線。</small>`
}

function failureRows(r) {
  const peak = Math.max(...r.failures.map((t) => t.count))
  return `<div class="failures"><b>第一次出現差異</b>${r.failures
    .filter((t) => t.count)
    .map(
      (row) =>
        `<button data-act="counter" data-k="${row.step}" aria-label="第 ${row.step} 格最先出錯，共 ${row.count} 組，按此重播例子"><span>第 ${row.step} 格</span><i><em style="width:${(100 * row.count) / peak}%"></em></i><b>${row.count.toLocaleString('en-US')} 組</b>${ico('Play', 14)}</button>`,
    )
    .join('')}</div>`
}
import { openFlight } from './labs/runway.js'
openFlight()
