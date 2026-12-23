// icons: Piano AudioLines Music2 RotateCcw SkipForward
import { $, $$, rect, label, dot, line } from '../ui.js'
import { fire, ic, panel } from './room.js'
import { tuneMap, rows, melody, stepSeconds as beat } from '../engines/airmail.js'
import { ring, off, playTrack } from './runway-film.js'
import { mixTake, freshTake, pads } from '../../../soundtrack/src/scoring.js'

const pitches = [4, 3, 2, 1, 0]
function tuneTrack(score) {
  const rate = 48000,
    length = Math.ceil(rate * (score.needed * beat + 1.5))
  const l = new Float32Array(length),
    r = new Float32Array(length)
  const plan = freshTake(0)
  plan.hits = score.steps.filter((c) => c.heard).map((c) => ({ at: (c.x - 1) * beat, k: melody(c.y), g: 87 }))
  mixTake(l, r, rate, plan)
  return { l, r, rate }
}
export function makeTune(accept, sound) {
  const notes = []
  let score = tuneMap(notes),
    timer = null,
    frame = 0
  const d = panel(
    '用旋律造關',
    `<div class="bComposer">
 <p>從 mi 起飛。按下琴鍵，讓音符變成星星。紙鳥每步只可升降一行，跨行時會多飛幾格。</p>
 <div class="bScoreTop"><b>鐘琴　·　五聲音階</b><span id="bUsed"></span></div>
 <canvas class="bRoll" width="840" height="382" role="img" aria-label="九格旋律"></canvas>
 <div class="bPiano">${pitches.map((v, i) => `<button type="button" data-pitch="${v}" aria-label="${rows[v]}，數字鍵 ${i + 1}" style="--key:${pads[melody(v)][3]}"><small>${i + 1}</small>${rows[v]}<i></i></button>`).join('')}</div>
 <div class="rGroup bScoreTools">${fire('tRest', '留空一格', 'SkipForward', 'rSm') + fire('tUndo', '復原', 'Undo2', 'rSm') + fire('tPlay', '試聽', 'Play', 'rSm')}</div>
 <p role="status" id="bTuneHint"></p><small>套用後會用星星建立新的九格航道，原來的草稿可用「復原」取回。</small>
 </div>`,
    fire('@close', '取消') + fire('tUse', '用這段旋律', 'Music2', 'rMain', 'disabled'),
    'bPanel bTonePanel',
  )
  const board = $('.bRoll', d),
    ctx = board.getContext('2d'),
    by = (a) => $('[data-do="' + a + '"]', d),
    used = $('#bUsed', d)
  const status = $('#bTuneHint', d),
    take = by('tUse'),
    listen = by('tPlay')
  function draw(now = 0) {
    const c = ctx
    rect(c, 0, 0, 840, 382, 0, '#121933')
    for (let i = 0; i < 5; i++) {
      const y = 49 + i * 60
      label(c, rows[i], 39, y, 24, pads[melody(i)][3], 'center', 650)
      line(
        c,
        [
          [81, y],
          [815, y],
        ],
        '#c3d8ff38',
        1.5,
      )
    }
    for (let i = 1; i <= 9; i++) {
      const x = 45 + i * 81
      if (now === i) rect(c, x - 37, 12, 74, 355, 14, '#effdff27')
      label(c, String(i), x, 346, 20, now === i ? '#ffffff' : '#b2c5e6', 'center')
      const note = score.steps[i - 1]
      for (let j = 0; j < 5; j++) dot(c, x, 49 + 60 * j, 3, '#8aa7cb6e')
      if (!note) continue
      const y = 49 + note.y * 60,
        color = pads[melody(note.y)][3]
      if (note.heard) {
        dot(c, x, y, now === i ? 33 : 27, color)
        label(c, '★', x, y, 29, '#222544', 'center', 730)
      } else if (note.fromInput) label(c, '–', x, y, 32, '#becbe8', 'center')
      else {
        c.beginPath()
        c.arc(x, y, 14, 0, 2 * Math.PI)
        c.strokeStyle = color
        c.lineWidth = 3
        c.stroke()
      }
    }
    board.setAttribute(
      'aria-label',
      score.steps.map((n) => (n.heard ? rows[n.y] : '休止')).join('、') || '尚未輸入音符',
    )
    $$('.bPiano button', d).forEach((b) =>
      b.classList.toggle(
        'hit',
        !!now && score.steps[now - 1]?.heard && +b.dataset.pitch === score.steps[now - 1].y,
      ),
    )
  }
  function stop() {
    clearTimeout(timer)
    timer = null
    off()
    $('span', listen).textContent = '試聽'
    listen.setAttribute('aria-label', '試聽')
    const icon = $('svg', listen)
    if (icon) icon.outerHTML = ic('Play', 18)
    draw()
  }
  function refresh() {
    score = tuneMap(notes)
    draw()
    used.textContent = score.needed + ' / 9 格'
    take.disabled = !score.map
    listen.disabled = !score.map
    by('tUndo').disabled = !notes.length
    by('tRest').disabled = score.needed >= 9
    const gaps = score.steps.filter((k) => !k.fromInput).length
    status.textContent = !score.needed
      ? '試彈 mi、sol、mi，再重複一次。'
      : score.needed === 9
        ? '九格已滿。可以試聽，再把航道交給同學。'
        : gaps
          ? '空心圓是飛過的格子。跨行多用了 ' + gaps + ' 格，接到星星才發聲。'
          : '還可使用 ' + (9 - score.needed) + ' 格。相同的音可以連續彈奏。'
  }
  function hit(note) {
    stop()
    if (note !== -1 && sound()) ring(melody(note))
    const next = tuneMap([...notes, note])
    if (next.fits) {
      notes.push(note)
      refresh()
    } else status.textContent = '這個音要飛至第 ' + next.needed + ' 格。請改用較近的音，或復原上一步。'
  }
  $$('.bPiano button', d).forEach((b) => (b.onclick = () => hit(+b.dataset.pitch)))
  by('tUndo').onclick = () => {
    stop()
    notes.pop()
    refresh()
  }
  by('tRest').onclick = () => hit(-1)
  take.onclick = () => {
    if (!score.map) return
    stop()
    d.close()
    accept(score.map)
  }
  listen.onclick = () => {
    if (timer !== null) return stop()
    if (sound()) playTrack(tuneTrack(score))
    else status.textContent = '目前已靜音。請先在試飛畫面開啟聲音。'
    $('span', listen).textContent = '停止'
    listen.setAttribute('aria-label', '停止')
    $('svg', listen).outerHTML = ic('Pause', 18)
    frame = 0
    const next = () => {
      if (!d.open || document.hidden || frame >= score.needed + 1) {
        stop()
        return
      }
      draw(++frame)
      timer = setTimeout(next, beat * 1000)
    }
    next()
  }
  d.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    if (/^[1-5]$/.test(e.key)) {
      e.preventDefault()
      hit(pitches[+e.key - 1])
    }
    if (e.key === 'Backspace') {
      e.preventDefault()
      by('tUndo').click()
    }
  })
  const quiet = () => {
    if (document.hidden) stop()
  }
  document.addEventListener('visibilitychange', quiet)
  d.addEventListener(
    'close',
    () => {
      stop()
      document.removeEventListener('visibilitychange', quiet)
    },
    { once: true },
  )
  refresh()
}
