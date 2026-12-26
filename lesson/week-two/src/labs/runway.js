// icons: CloudLightning RadioTower ArrowBigRight RotateCcw Cloud Moon GalleryThumbnails SquarePen Wind Eraser Plane Star Flag Medal ChevronLeft ClipboardCopy StepForward Film Music2
import { $, $$, png, download, say, reduce } from '../ui.js'
import { mount, ic, fire, txt, panel, lim, chip, dataFile, readFile, bindDrag } from './room.js'
import {
  stepSeconds,
  arrows,
  stepNames,
  types,
  emptyMap,
  levels,
  raw,
  validGame,
  starCount,
  priceOf,
  unfold,
  compress,
  replacement,
  simulate,
  commandText,
  solve,
  mapCode,
  decodeMap,
  guidance,
} from '../engines/airmail.js'
import {
  art,
  point,
  awake,
  ring,
  off,
  filmFrame,
  soundtrack,
  playTrack,
  encode,
  stills,
  mvProject,
  wave,
} from './runway-film.js'
import { together, passOn } from '../../../soundtrack/src/transfer.js'
import { makeTune } from './flight-tune.js'
import { display, qr, card, shareURL } from './flight-card.js'
const book = [
  [
    '先聽，再找規律',
    '每個指令向右飛一格，兼可升降一行。紙鳥由中央起飛，接到星星時按高度奏出五聲音階中的一個音。能否用三個方向和一個重複積木奏出九個音？',
  ],
  [
    '如何計算',
    '每個方向用一塊積木。重複一段指令只多用一塊，不能套疊。「重複」只取最後數步，次數包括已輸入的一次。改動其中一格後，該段先展開。折疊和展開不改變實際航線。',
  ],
  [
    '先走再判斷',
    '先移動，再接星星、取護盾或碰到雷雲，最後才處理氣流。每個護盾可抵銷一次雷雲。指令不可超越上下邊界。氣流遇到最高一行時維持原位。接齊所有星並飛至第九格才算過關。',
  ],
  [
    '解法可以不同',
    '系統逐步排除走不通的航線，再比較每條可行航線所需的最少積木。通關得一章，少於九塊積木得兩章，達到最少積木得三章。',
  ],
  [
    '兩人互相出題',
    '在「造關」拖動星星、雷雲或護盾，看到可行航線才交給同伴。讓同學先預測星星的音高，用「逐步」指出第一個需要修改的地方。關卡代碼只包含格子和風力設定。',
  ],
  [
    '先作曲，再編程',
    '在「造關」按「旋律造關」，先彈 mi、sol、mi，再試 mi、la、mi。兩句有相同數目的音，為何第二句需要更多格？空心圓表示飛往下一個音時經過的高度，只有星星會發聲。製作九格旋律時可加入休止。',
  ],
  [
    '把程式帶到音樂課',
    '過關後可匯出八秒飛行短片、聲軌或分鏡工程。將 .dd365 檔案在第二版 012 聲畫實驗室的剪輯室開啟。甲版只用鐘琴奏出星星的音。乙版以木琴重奏同一段旋律，並加入配樂。',
  ],
]
const symbols = ['MoveUpRight', 'ArrowRight', 'MoveDownRight']
const tools = [
  ['star', '星星', 'Star'],
  ['storm', '雷雲', 'CloudLightning'],
  ['shield', '護盾', 'Shield'],
  ['', '擦去', 'Eraser'],
]
const id = 'DD365-014-Flight-v4'
const game = (n) => ({
  level: n,
  blocks: raw(n === 0 ? 'u.d' : ''),
  map: structuredClone(levels[n].map),
  badges: Array(levels.length).fill(0),
})
const countBadges = (n) => [0, 1, 2].map((k) => `<i class="${k < n ? 'lit' : ''}">★</i>`).join('')
const directions = (a = 'bmove') =>
  [...'u.d'].map((k, i) => fire(a + ':' + k, stepNames[k], symbols[i], 'bStep')).join('')
const disabled = (test) => (test ? 'disabled' : '')
const indexOf = (n) => String(n + 1).padStart(2, '0')
export function openFlight() {
  mount({ name: '星光航線', lab: '規則除錯', icon: 'Bug', notes: book }, (api) => {
    let state = game(0),
      plan = solve(state.map),
      run,
      progress = 0,
      running = false,
      recorded = false,
      sound = true,
      ride = false,
      canRide = true
    let raf = 0,
      canvas,
      undo = [],
      drag = null,
      brush = 'star',
      boardDraft = null,
      designUndo = [],
      stored = []
    const host = api.host
    const map = () => boardDraft || state.map
    const labels = () => (state.level < 0 ? '我的關卡' : levels[state.level].name)
    const blocks = () => state.blocks,
      tape = () => unfold(blocks())
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
      off()
    }
    const fresh = () => {
      stop()
      run = simulate(map(), boardDraft ? '' : tape())
      progress = 0
      ride = false
      recorded = false
    }
    const solveNow = () => (plan = solve(map()))
    function layout() {
      const design = !!boardDraft
      host.innerHTML = `<div class="rTopline bHead"><div><span class="rMeta">${design ? '航道設計室' : state.level < 0 ? '同學挑戰' : indexOf(state.level) + '　／　08　　' + labels()}</span><h2>${design ? '畫一條航線，讓同學挑戰。' : '接齊 ' + starCount(map()) + ' 顆星，飛到終點。'}</h2></div>
 <div class="rButtons">${design ? fire('bcancel', '返回', 'ArrowLeft') : fire('blevels', '選關', 'Grid2X2') + fire('bedit', '造關', 'SquarePen')}</div></div>
 <div class="bWork ${design ? 'painting' : ''}"><section><div class="bScreen"><canvas id="bSky" width="1100" height="646" aria-label="維港上空的五行航道。使用方向鍵安排行程。"></canvas><div id="bControls"></div></div>
 <div id="bStrip"></div></section><aside class="rCard bDeck"><div id="bTools"></div></aside></div>
 <div class="rFoot bNote">${ic('Info', 16)}<span>${design ? '橫向是第 1 至 9 步。每一列只可接一顆星。請至少放置一顆星。' : '每步向右一格。每個護盾可抵銷一次雷雲。' + (map().wind ? '第 3、6、9 格的氣流在接星星後生效。' : '') + '在電腦可用 ↑ → ↓ 和空白鍵。'}</span></div>`
      canvas = $('#bSky', host)
      canvas.tabIndex = 0
      const spot = (x, y) => point((x / canvas.width) * 1100, (y / canvas.height) * 646)
      bindDrag(
        canvas,
        (x, y) => {
          if (!boardDraft) return false
          drag = { used: new Set(), before: structuredClone(boardDraft) }
          applyBrush(...spot(x, y))
        },
        (x, y) => applyBrush(...spot(x, y)),
        () => {
          if (!drag) return
          if (drag.used.size > 0) {
            designUndo.push(drag.before)
            designUndo = designUndo.slice(-36)
          }
          drag = null
          solveNow()
          toolsRefresh()
          draw()
        },
      )
      draw()
      toolsRefresh()
    }
    function draw() {
      if (!api.alive() || !canvas || !run) return
      canRide = art(canvas, map(), run.frames, progress, progress * 0.75 + 1.27, {
        ride,
        design: !!boardDraft,
        finish: recorded && run.win,
        repaint: () => requestAnimationFrame(draw),
      })
      if (!canRide) ride = false
    }
    function progressLabel() {
      const k = Math.floor(progress + 0.001),
        s = run.frames[k] || run.frames.at(-1)
      if (running) return '第 ' + Math.max(1, Math.ceil(progress)) + ' 步　' + (s.why || '飛行中')
      if (s.end === '到達') return '已接齊 ' + s.stars + ' 顆星。'
      if (s.end === '漏星' || (run.earliest && run.earliest <= s.x))
        return '第 ' + run.earliest + ' 步　' + run.frames[run.earliest].why
      if (k === 0) return '從中間一行起飛。'
      return '第 ' + k + ' 步　' + (s.why || stepNames[s.command] + '一格。')
    }
    function controls() {
      const l = tape().length
      $('#bControls').innerHTML = boardDraft
        ? `<div class="bToolsRow">${tools.map(([k, n, i]) => chip('btool:' + k, n, brush === k, i)).join('')}</div>`
        : `<div class="bToolsRow">${fire('bgo', running ? '暫停' : progress >= run.frames.length - 1 && progress > 0 ? '再飛' : progress > 0 ? '繼續' : '試飛', running ? 'Pause' : 'Play', 'rMain', disabled(!l))}
 ${fire('bone', '逐步', 'StepForward', '', disabled(!l))}
 ${fire('bbegin', '從頭開始', 'RotateCcw', 'rIcon', disabled(!progress && !running))}
 <span></span>
 ${canRide ? fire('bview', ride ? '全景' : '跟飛', ride ? 'Grid2X2' : 'Bird', '', `aria-pressed="${ride}"`) : ''}
 ${fire('bsound', sound ? '關閉聲音' : '開啟聲音', sound ? 'Volume2' : 'VolumeX', 'rIcon')}
 </div>`
    }
    function strip() {
      if (boardDraft) {
        $('#bStrip').innerHTML =
          `<div class="rBetween bSketch">${chip('bwind', '上升氣流', map().wind, 'Wind')}${fire('bundoDesign', '復原', 'Undo2', '', disabled(!designUndo.length))}${fire('bempty', '清空', 'Eraser')}</div>`
        return
      }
      const t = tape()
      $('#bStrip').innerHTML = `<div class="bTape">${Array.from({ length: 9 }, (_, i) => {
        const k = t[i]
        return `<button data-do="bcell:${i}" aria-label="第 ${i + 1} 步，${stepNames[k] || '未有指令'}" ${disabled(i > t.length)}><i>${i + 1}</i>${k ? ic(symbols['u.d'.indexOf(k)], 24) : i === t.length ? ic('Plus', 17) : ''}</button>`
      }).join(
        '',
      )}</div><div class="bReport" role="status"><span id="bRead"></span>${fire('blegend', '航道資料', 'Rows3', 'rLink rSm')}</div>`
    }
    function highlight() {
      if (!$('#bRead')) return
      const i = Math.ceil(progress)
      $$('.bTape button', host).forEach((el, k) => {
        el.classList.toggle('here', k + 1 === i)
        el.classList.toggle('oops', run.earliest === k + 1 && run.earliest <= i)
      })
      $('#bRead').textContent = progressLabel()
    }
    function toolsRefresh() {
      controls()
      strip()
      if (boardDraft) {
        const t = starCount(map())
        $('#bTools').innerHTML = `<div class="bCompose"><span class="rMeta">航道檢查</span>
 <h3>${t ? (plan.count ? plan.count + ' 條可行航線' : '暫時未能通過') : '先放一顆星'}</h3>
 <p class="rDesc">${t ? (plan.count ? '接齊 ' + t + ' 顆星，至少需要 ' + plan.min + ' 塊積木。試加一片雷雲，讓同學另找航線。' : '到第 ' + (plan.far + 1) + ' 格便無法繼續。請檢查星星的高度、護盾和雷雲。') : '點選星星，再按格子。雷雲會擋路，護盾能抵銷一次碰撞。'}</p>
 <div class="bToolStack">${fire('buse', '試玩這一關', 'Play', 'rMain rWide rBig', disabled(!plan.count)) + fire('bsend', '交給同學', 'Send', 'rWide', disabled(!plan.count))} <div class="rGroup bDesignPair">${fire('btune', '旋律造關', 'Piano') + fire('bdesignKeys', '精確放置', 'Keyboard')}</div></div>
 <small>分享代碼只包含航道設計。</small></div>`
        return
      }
      const len = tape().length,
        won = recorded && run.win,
        stars = state.level >= 0 ? state.badges[state.level] : 0
      const intro = state.level < 0 ? '為這條新航道編排九步。' : levels[state.level].tip
      const price = priceOf(blocks())
      $('#bTools').innerHTML =
        `<div class="bCompose"><div class="rBetween"><h3>你的程式</h3><span class="bCount">${price} 塊 · ${len} / 9 步</span></div>
 <div id="bCode" class="bCode">${
   blocks()
     .map(
       (r, i) =>
         `<button class="bBlock ${r.times > 1 ? 'loop' : ''}" data-do="bblock:${i}" aria-label="${[...r.body].map((k) => stepNames[k]).join('，')}，執行 ${r.times} 次">${r.times > 1 ? `<small>${ic('Repeat', 16)} × ${r.times}</small>` : ''}<span>${[...r.body].map((k) => ic(symbols['u.d'.indexOf(k)], 22)).join('')}</span></button>`,
     )
     .join('') || '<span class="bGhost">選一個方向開始。</span>'
 }</div>
 ${won ? `<div class="bReward"><span>${countBadges(rating())}</span><b>${price === plan.min ? '已用最少積木！' : '航線完成！最少可用 ' + plan.min + ' 塊。'}</b></div>` : `<p class="rDesc">${recorded && run.earliest ? '先修正第 ' + run.earliest + ' 步。選擇下方步數，換一個方向。' : len === 9 ? '九步已排好。預測紙鳥的路線，然後按「試飛」。' : txt(intro)}</p>`}
 <div class="bArrows">${directions()}</div>
 <div class="bActions">${fire('brepeat', '重複', 'Repeat', '', disabled(len < 1 || len >= 9)) + fire('bundo', '復原', 'Undo2', '', disabled(!undo.length)) + fire('bclear', '清空', 'Trash2', 'rIcon', disabled(!len))}</div>
 <div class="bExtras">${fire('bhint', '提示', 'Lightbulb', 'rLink') + fire('bfold', '比較寫法', 'Layers', 'rLink', disabled(!len))}</div>
 ${won ? `<div class="bUnlocked">${fire('bcinema', '播放飛行短片', 'Film', 'rMain rWide rBig') + fire('bnext', state.level === levels.length - 1 || state.level === -1 ? '選關' : '下一關', 'ArrowRight', 'rWide')}</div>` : `<div class="bTarget">${ic('Medal', 22)}<span>挑戰最少 ${plan.min} 塊積木</span><b>${countBadges(stars)}</b></div>`}</div>`
      for (const el of $$('.bStep', host)) el.disabled = len >= 9
      highlight()
    }

    function change(next, remember = true) {
      if (remember) {
        undo.push(structuredClone(blocks()))
        undo = undo.slice(-45)
      }
      state.blocks = next
      fresh()
      toolsRefresh()
      draw()
    }
    function move(k) {
      if (boardDraft || tape().length >= 9) return
      change([...blocks(), ...raw(k)])
      if (sound) ring(6 + { u: 3, '.': 2, d: 1 }[k], 0.23)
    }
    function switchMap(m) {
      stored.push(structuredClone(state))
      stored = stored.slice(-20)
      state = { ...m, badges: state.badges }
      undo = []
      boardDraft = null
      solveNow()
      fresh()
      layout()
      window.scrollTo(0, 0)
    }
    function rating() {
      return priceOf(blocks()) <= plan.min ? 3 : priceOf(blocks()) < 9 ? 2 : 1
    }
    function arrive() {
      recorded = progress === run.frames.length - 1
      if (run.win && recorded && state.level >= 0)
        state.badges[state.level] = Math.max(state.badges[state.level], rating())
      running = false
      draw()
      toolsRefresh()
    }
    function chime(i) {
      let f = run.frames[i]
      if (!f || !sound) return
      if (f.note !== null) ring(f.note)
      else if (f.hits.includes('shield')) ring(5, 0.45)
      else if (f.end === '雷雲' || f.end === '越界') ring(3, 0.5)
    }
    function pause() {
      if (!running) return
      stop()
      if (api.alive() && !boardDraft) controls()
    }
    function play(one = false) {
      if (boardDraft || !tape().length) return
      if (!one && running) {
        pause()
        return
      }
      if (sound) awake()
      stop()
      const max = run.frames.length - 1
      if (progress >= max) {
        progress = 0
        recorded = false
      }
      const a = progress,
        b = one ? Math.min(max, Math.floor(a + 0.001) + 1) : max,
        t0 = performance.now()
      running = true
      controls()
      let previous = Math.floor(progress)
      const step = (now) => {
        if (!running || !api.alive()) return
        progress = lim(a + (now - t0) / (one ? 375 : stepSeconds * 1000), a, b)
        while (previous < Math.floor(progress)) {
          previous++
          chime(previous)
        }
        draw()
        highlight()
        if (progress >= b) arrive()
        else raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }
    function editOne(index) {
      pause()
      if (index >= tape().length) {
        panel(
          '加入第 ' + (index + 1) + ' 步',
          '<div class="bArrows">' + directions('badd') + '</div>',
          '',
          'bPanel',
        )
        return
      }
      const d = panel(
        '修改第 ' + (index + 1) + ' 步',
        `<div class="rStack"><p>${txt(stepNames[tape()[index]])}。若只改這一步，所屬的重複積木會先展開。</p><div class="bArrows">${directions('bset')}</div><p class="rDesc">亦可一次刪去這一步和之後的所有指令。</p></div>`,
        fire('btrim:' + index, '從這裏重寫', 'Eraser'),
        'bPanel',
      )
      d.dataset.cell = index
    }
    function block(i) {
      const start = unfold(blocks().slice(0, i)).length,
        b = blocks()[i]
      if (b.times === 1) return editOne(start)
      pause()
      const d = panel(
        '重複積木',
        `<div class="rStack"><div class="bBigText">${commandText([b])}</div><p>修改這一組內的方向，每次重複都會改變。</p><div class="bLoopButtons">${[...b.body].map((k, j) => fire('brotate:' + j, arrows[k])).join('')}</div><div class="bLoopOptions"><label>執行次數<input id="bTimes" class="rField" type="number" min="2" max="9" value="${b.times}"></label></div><p class="bFail"></p></div>`,
        fire('bexpand:' + i, '全部展開', 'Expand') + fire('bkeepLoop:' + i, '套用', 'Check', 'rMain'),
        'bPanel',
      )
      d.dataset.body = b.body
    }
    function repeat() {
      pause()
      const len = tape().length,
        z = Math.min(4, len, 9 - len)
      if (z < 1) {
        say('先排好要重複的步驟，並預留重複的空間。')
        return
      }
      const initial = Math.min(z, 3)
      const d = panel(
        '重複最後一組指令',
        `<div class="rStack"><p>從程式末端選一組指令。執行次數包括已經輸入的一次。</p>
 <div class="bLoopOptions"><label>最後幾步<select class="rField" id="bSpan">${Array.from({ length: z }, (_, i) => `<option value="${i + 1}" ${i + 1 === initial ? 'selected' : ''}>${i + 1} 步</option>`).join('')}</select></label>
 <label>執行次數<select class="rField" id="bRepeat"></select></label></div>
 <div id="bSample" class="bBigText"></div><p id="bTotal" class="rDesc"></p></div>`,
        fire('bapply', '加入重複', 'Repeat', 'rMain'),
        'bPanel',
      )
      const span = $('#bSpan', d),
        times = $('#bRepeat', d)
      span.onchange = () => {
        const n = Math.floor((9 - len) / +span.value) + 1
        times.innerHTML = Array.from(
          { length: n - 1 },
          (_, i) =>
            `<option value="${i + 2}" ${i + 2 === Math.min(n, 3) ? 'selected' : ''}>${i + 2} 次</option>`,
        ).join('')
        times.onchange()
      }
      times.onchange = () => {
        const arr = wrap(+span.value, +times.value)
        $('#bSample', d).textContent = commandText(arr)
        $('#bTotal', d).textContent = unfold(arr).length + ' 步，用了 ' + priceOf(arr) + ' 塊積木。'
      }
      span.onchange()
    }
    function wrap(n, times) {
      const t = tape(),
        rem = t.length - n
      let i = 0,
        cut = 0
      while (i < blocks().length) {
        const l = blocks()[i].body.length * blocks()[i].times
        if (cut + l > rem) break
        cut += l
        i++
      }
      return [...blocks().slice(0, i), ...raw(t.slice(cut, rem)), { body: t.slice(rem), times }]
    }
    function fold() {
      pause()
      const best = compress(tape()),
        cost = priceOf(best)
      panel(
        '同一條航線，兩種寫法',
        `<div class="rStack"><p>逐步輸入　／　${tape().length} 塊</p>
 <div class="bBigText">${commandText(raw(tape()))}</div><p>這條航線的最短寫法　／　${cost} 塊</p>
 <div class="bBigText">${commandText(best)}</div><p>每個方向一塊，每個重複框再加一塊。重複框不可套疊。${cost === tape().length ? '這一次使用重複框也不能減少積木。' : '飛行的步數保持不變。'}</p></div>`,
        fire('bunfold', '逐步展開', 'Expand') + fire('bcompress', '使用最短寫法', 'Check', 'rMain'),
        'bPanel',
      )
    }
    function hint() {
      pause()
      const g = guidance(plan, tape())
      if (!g) return
      const text =
        g.at > 9
          ? '這條航線已能接齊星星。試試「比較寫法」，看看能否用較少積木。'
          : g.at > tape().length
            ? '從第 ' + g.at + ' 步繼續。尚有 ' + g.alternatives + ' 條航線可以接齊全部星星。'
            : '按目前安排，在第 ' + g.at + ' 步之後已沒有可行的完整航線。你可從這裏重試。'
      panel(
        '還能接齊星星嗎？',
        `<div class="rProse"><p>${text}</p>${g.at <= 9 ? `<details><summary>查看這一步的可行方向</summary><div class="bBigText">${g.options.map((k) => arrows[k] + ' ' + stepNames[k]).join('　')}</div></details>` : ''}<aside>系統只考慮九步內接齊星星、避開危險而且不越界的航線。</aside></div>`,
        g.at <= tape().length
          ? fire('btrim:' + (g.at - 1), '從第 ' + g.at + ' 步重寫', 'Pencil', 'rMain')
          : fire('@close', '繼續嘗試', 'ArrowRight', 'rMain'),
        'bPanel',
      )
    }
    function legend() {
      pause()
      panel(
        '航道資料',
        `<div class="rStack"><p>由上至下共五行，從第三行出發。圖中數字代表向前飛行的步數。</p><div class="bLegend">${Array.from(
          { length: 9 },
          (_, i) => {
            const hits = map()
              .items.filter(([x]) => x === i + 1)
              .sort((a, b) => a[1] - b[1])
            return `<div><b>第 ${i + 1} 步</b><span>${hits.map(([, j, t]) => '第 ' + (j + 1) + ' 行有' + tools.find(([k]) => k === t)[1]).join('、') || '沒有物件'}${map().wind && i % 3 === 2 ? '。最後升高一行' : ''}</span></div>`
          },
        ).join('')}</div></div>`,
        '',
        'bPanel',
      )
    }
    function choose() {
      pause()
      panel(
        '選擇航線',
        `<div class="bLevels">${levels.map(({ name }, i) => `<button data-do="blevel:${i}" class="bOption"><i>${indexOf(i)}</i><b>${name}</b><span>${countBadges(state.badges[i])}</span></button>`).join('')}</div><div class="bPaste"><label>同學的關卡代碼<input id="bPass" class="rField" autocomplete="off" placeholder="十九個英文字母或數字" maxlength="500"></label>${fire('bopen', '開啟', 'ArrowRight', 'rMain')}</div><p class="bFail"></p>`,
        stored.length ? fire('bprevious', '取回上一關的進度', 'Undo2') : fire('@close', '返回', 'ArrowLeft'),
        'bPanel',
      )
    }
    function design() {
      pause()
      boardDraft = structuredClone(state.map)
      designUndo = []
      brush = 'star'
      solveNow()
      fresh()
      layout()
    }
    function applyBrush(x, y) {
      if (!drag || x < 1 || x > 9 || y < 0 || y > 4) return
      const key = x * 5 + y
      if (drag.used.has(key)) return
      drag.used.add(key)
      const a = boardDraft.items.filter(
        ([i, j, t]) => !(i === x && (j === y || (t === brush && t === 'star'))),
      )
      if (brush) a.push([x, y, brush])
      boardDraft.items = a
      draw()
    }
    function keys() {
      const d = panel(
        '精確放置',
        `<div class="rStack"><p>用按鈕逐格切換空白、星星、雷雲及護盾。由左至右，每列代表一步。每列只保留一顆星。</p><div class="bFine"></div></div>`,
        fire('@close', '完成', 'Check', 'rMain'),
        'bPanel',
      )
      redrawGrid(d)
    }
    function redrawGrid(d) {
      const focus = document.activeElement?.dataset?.do
      $('.bFine', d).innerHTML = Array.from({ length: 45 }, (_, a) => {
        const x = (a % 9) + 1,
          y = Math.floor(a / 9),
          k = boardDraft.items.find(([i, j]) => i === x && j === y)?.[2] || '',
          info = tools.find(([t]) => t === k)
        return `<button data-do="bgrid:${a}" class="tg-${k}" aria-label="第 ${x} 步第 ${y + 1} 行，${k ? info[1] : '空白'}">${k ? ic(info[2], 17) : '·'}</button>`
      }).join('')
      if (focus?.startsWith('bgrid')) $('[data-do="' + focus + '"]', d)?.focus()
    }
    function share() {
      pause()
      if (!plan.count) return
      const code = mapCode(map()),
        link = shareURL(code)
      panel(
        '交給同學挑戰',
        `<div class="bShare"><div>${qr(code).createSvgTag({ cellSize: 6, margin: 24, scalable: true })}</div><strong>${display(code)}</strong><p>${link ? '掃描圖碼便可在相同網站開啟挑戰。' : '掃描圖碼取得文字，或直接抄下代碼。在另一部裝置開啟本網頁，在「選關」輸入。'}</p><p class="rDesc">只傳遞關卡，沒有解法或作答紀錄。</p></div>`,
        fire('bcopy', link ? '複製連結' : '複製代碼', 'Copy') + fire('bcard', '挑戰書', 'Image', 'rMain'),
        'bPanel',
      )
    }

    let film = null,
      buffer = null,
      cacheMovie = null
    function filmData() {
      const key = mapCode(state.map) + tape()
      if (buffer?.key !== key) {
        buffer = { key, raw: soundtrack(run.frames) }
        cacheMovie = null
      }
      return buffer.raw
    }
    function cinema() {
      pause()
      if (!run.win || !recorded) return
      const d = panel(
        '星光航線　／　' + labels(),
        `<div class="bShow"><canvas id="bReel" width="1100" height="646" aria-label="飛行短片"></canvas></div>
 <div id="bMovieTools"></div><p class="bFail" role="status"></p>
 ${together() ? fire('bSendScore', '在 012 配樂', 'Send', 'rWide') : ''}
 <details class="bImport"><summary>在 012 聲畫實驗室繼續配樂</summary><p>甲版只有星星的鐘琴聲，乙版有木琴和配樂。每格相隔 0.75 秒。${together() ? '可把分鏡直接送到 012。若已下載影片，傳送時會改用完整短片。' : ''}</p><p>在另一部裝置使用時，請先下載飛行工程。開啟第二版 012，進入「剪輯室」，按資料夾圖示並選擇「讀取工程」。按「配樂」可逐一修改星星的聲音，亦可切換乙版。若裝置不支援影片編碼，可先下載八格分鏡。</p>
 ${fire('bstills', '下載八格分鏡工程', 'GalleryThumbnails')}</details>`,
        '',
        'bPanel wide4',
      )
      const cfg = (film = {
        d,
        canvas: $('#bReel', d),
        running: false,
        job: null,
        raf: 0,
        t: 0,
        raw: filmData(),
      })
      d.addEventListener(
        'close',
        () => {
          if (film === cfg) {
            cutFilm()
            film = null
            draw()
          }
        },
        { once: true },
      )
      filmFrame(cfg.canvas, state.map, run.frames, 0)
      movieTools()
      if (!reduce()) playFilm()
    }
    function movieTools() {
      if (!film?.d.open) return
      const k = film
      const send = $('[data-do=bSendScore]', k.d)
      if (send) {
        send.hidden = !!k.job
        const msg = cacheMovie ? '把短片送到 012 配樂' : '把八格分鏡送到 012 配樂'
        $('span', send).textContent = msg
        send.setAttribute('aria-label', msg)
      }
      $('#bMovieTools', k.d).innerHTML = k.job
        ? `<div class="bGenerating"><progress id="bProgress" max="100" value="0"></progress><span id="bPercent">準備中</span>${fire('babort', '取消', 'X')}</div>`
        : `<div class="bFilmButtons">${fire('breel', k.running ? '暫停' : k.t >= 8 ? '重播' : '播放', k.running ? 'Pause' : 'Play', 'rMain') + fire('bexport', '下載影片', 'Download') + fire('bproject', '012 飛行工程', 'Film') + fire('bwav', '聲軌', 'AudioLines')}</div>`
    }
    function cutFilm() {
      if (!film) return
      cancelAnimationFrame(film.raf)
      film.job = null
      film.running = false
      off()
    }
    function playFilm() {
      const f = film
      if (!f || f.job) return
      if (f.running) {
        cutFilm()
        movieTools()
        return
      }
      if (f.t >= 8) f.t = 0
      f.running = true
      const base = f.t,
        start = performance.now()
      if (sound) playTrack(f.raw, base)
      function show(now) {
        if (!f.running || !f.d.open) return
        f.t = lim(base + (now - start) / 1000, 0, 8)
        filmFrame(f.canvas, state.map, run.frames, f.t)
        if (f.t < 8) f.raf = requestAnimationFrame(show)
        else {
          cutFilm()
          movieTools()
        }
      }
      movieTools()
      f.raf = requestAnimationFrame(show)
    }
    const filename = () => '014-夜航紙鳥-' + labels()
    async function takeHome(mode) {
      const f = film
      if (!f || f.job) return
      cutFilm()
      $('.bFail', f.d).textContent = ''
      const job = (f.job = {})
      movieTools()
      const alive = () => f === film && f.d.open && f.job === job
      try {
        if (mode === 'send') {
          await passOn('night', () =>
            cacheMovie ? mvProject([cacheMovie.blob], run.frames) : stills(f.canvas, state.map, run.frames),
          )
          if (alive()) $('.bFail', f.d).textContent = '已在新分頁開啟聲畫實驗室。'
          return
        }
        if (mode === 'stills') {
          const file = await stills(f.canvas, state.map, run.frames)
          if (alive()) download(filename() + '-分鏡.dd365', file)
          return
        }
        cacheMovie ??= await encode(
          f.canvas,
          state.map,
          run.frames,
          f.raw,
          (p) => {
            if (alive()) {
              $('#bProgress', f.d).value = p
              $('#bPercent', f.d).textContent = p + '%'
            }
          },
          alive,
        )
        if (!alive()) return
        if (mode === 'project') download(filename() + '.dd365', mvProject([cacheMovie.blob], run.frames))
        else download(filename() + '.' + cacheMovie.ext, cacheMovie.blob)
      } catch (e) {
        if (e.name !== 'AbortError' && alive())
          $('.bFail', f.d).textContent = e.message || '未能製作影片。請嘗試下載分鏡工程。'
      } finally {
        if (alive()) {
          f.job = null
          movieTools()
          filmFrame(f.canvas, state.map, run.frames, f.t)
        }
      }
    }
    function work(data) {
      const p = solve(data.map)
      if (!p.count) throw Error('這個關卡暫時無法通過，請先使用可行的航線。')
      stored.push(structuredClone(state))
      state = data
      plan = p
      undo = []
      boardDraft = null
      fresh()
      layout()
    }
    function saveTrip() {
      png('014-飛行紀錄', card(state.map, labels(), blocks(), plan))
    }
    function savePuzzle() {
      png('014-同學挑戰書', card(map(), boardDraft ? '同學的航道' : labels(), null, plan))
    }
    function exports() {
      if (boardDraft)
        return [
          plan.count && ['挑戰書', 'PNG · 航線和代碼，不含解法', 'Image', savePuzzle],
          plan.count && ['關卡代碼', '交給同學嘗試', 'Send', share],
          [
            '儲存設計草稿',
            'JSON · 亦可保留未完成的航道',
            'Save',
            () => dataFile('DD365-bird-design', { map: map() }, '014-航道設計'),
          ],
          ['開啟設計草稿', '取代現有航道設計', 'FolderOpen', openDraft],
        ]
      return [
        recorded && run.win && ['飛行短片及 012 工程', '八秒短片、原創音符及分鏡工程', 'Film', cinema],
        recorded && run.win && ['飛行紀錄', 'PNG · 航線和積木', 'Image', saveTrip],
        ['送出挑戰書', 'PNG · 航道設計及代碼，不含解法', 'Send', savePuzzle],
        ['顯示關卡代碼', '同學可在「選關」輸入', 'Grid2X2', share],
        [
          '儲存飛行工作檔',
          'JSON · 保留關卡、積木及獎章',
          'Save',
          () => dataFile(id, state, '014-飛行工作檔'),
        ],
        ['開啟飛行工作檔', '繼續上次任務', 'FolderOpen', () => readFile(id, validGame, work, 12000)],
        ['開啟設計草稿', '回到航道設計室', 'Pencil', openDraft],
      ]
    }
    function openDraft() {
      readFile(
        'DD365-bird-design',
        (v) => validGame({ level: -1, badges: game(0).badges, map: v.map, blocks: [] }),
        (v) => {
          designUndo = []
          boardDraft = v.map
          solveNow()
          fresh()
          layout()
        },
        12000,
      )
    }
    const actions = {
      bmove: move,
      bgo: () => play(),
      bone: () => play(true),
      bbegin() {
        stop()
        progress = 0
        draw()
        toolsRefresh()
      },
      bview() {
        ride = !ride
        controls()
        draw()
      },
      bsound() {
        sound = !sound
        if (sound) ring(9, 0.38)
        controls()
      },
      bclear() {
        change([])
      },
      bundo() {
        if (undo.length) change(undo.pop(), false)
      },
      bcell: (k) => editOne(+k),
      bblock: (k) => block(+k),
      btrim(k, b, d) {
        d.close()
        change(raw(tape().slice(0, +k)))
      },
      badd(k, b, d) {
        d.close()
        move(k)
      },
      bset(k, b, d) {
        d.close()
        change(replacement(blocks(), +d.dataset.cell, k))
      },
      brepeat: repeat,
      bapply(k, b, d) {
        const x = wrap(+$('#bSpan', d).value, +$('#bRepeat', d).value)
        d.close()
        change(x)
      },
      bexpand(k, b, d) {
        const arr = blocks().flatMap((r, i) => (i === +k ? raw(r.body.repeat(r.times)) : [r]))
        d.close()
        change(arr)
      },
      brotate(j, b, d) {
        const k = +j,
          v = d.dataset.body,
          m = 'u.d',
          item = m[(m.indexOf(v[k]) + 1) % 3]
        d.dataset.body = v.slice(0, k) + item + v.slice(k + 1)
        $('span', b).textContent = arrows[item]
      },
      bkeepLoop(k, b, d) {
        const next = structuredClone(blocks()),
          n = +$('#bTimes', d).value
        if (!Number.isInteger(n) || n < 2 || n > 9) {
          $('.bFail', d).textContent = '請輸入 2 至 9 的整數。'
          return
        }
        next[+k] = { body: d.dataset.body, times: n }
        if (unfold(next).length > 9) {
          $('.bFail', d).textContent = '超過九步。請減少重複次數。'
          return
        }
        d.close()
        change(next)
      },
      bhint: hint,
      blegend: legend,
      bfold: fold,
      bunfold(k, b, d) {
        d.close()
        change(raw(tape()))
      },
      bcompress(k, b, d) {
        d.close()
        change(structuredClone(compress(tape())))
      },
      blevels: choose,
      blevel(k, b, d) {
        d.close()
        switchMap(game(+k))
      },
      bnext() {
        if (state.level < 0 || state.level >= levels.length - 1) choose()
        else switchMap(game(state.level + 1))
      },
      bprevious(k, b, d) {
        d.close()
        const prev = stored.pop()
        state = { ...prev, badges: state.badges }
        undo = []
        solveNow()
        fresh()
        layout()
      },
      bopen(k, b, d) {
        try {
          const m = decodeMap($('#bPass', d).value)
          if (!solve(m).count) throw Error('航道未能通過，請出題者再檢查。')
          d.close()
          switchMap({ ...game(0), level: -1, map: m, blocks: [] })
        } catch (e) {
          $('.bFail', d).textContent = e.message
        }
      },
      bedit: design,
      bcancel() {
        boardDraft = null
        solveNow()
        fresh()
        layout()
      },
      btool(k) {
        brush = k
        controls()
      },
      bempty() {
        designUndo.push(structuredClone(boardDraft))
        boardDraft = emptyMap()
        solveNow()
        fresh()
        toolsRefresh()
        draw()
      },
      bundoDesign() {
        if (designUndo.length) {
          boardDraft = designUndo.pop()
          solveNow()
          fresh()
          toolsRefresh()
          draw()
        }
      },
      bwind() {
        designUndo.push(structuredClone(boardDraft))
        boardDraft.wind = !boardDraft.wind
        solveNow()
        toolsRefresh()
        draw()
      },
      btune() {
        makeTune(
          (m) => {
            designUndo.push(structuredClone(boardDraft))
            designUndo = designUndo.slice(-36)
            boardDraft = m
            brush = 'star'
            solveNow()
            fresh()
            toolsRefresh()
            draw()
            say('旋律已變成星星。按「試玩這一關」，用程式重現節奏。')
          },
          () => sound,
        )
      },
      bdesignKeys: keys,
      bgrid(k, b, d) {
        const i = (+k % 9) + 1,
          j = Math.floor(+k / 9),
          old = brush,
          t = boardDraft.items.find(([x, y]) => x === i && y === j)?.[2] || ''
        brush = types[(types.indexOf(t) + 1) % types.length]
        drag = { used: new Set() }
        designUndo.push(structuredClone(boardDraft))
        designUndo = designUndo.slice(-36)
        applyBrush(i, j)
        drag = null
        brush = old
        solveNow()
        toolsRefresh()
        redrawGrid(d)
      },
      buse() {
        switchMap({ ...game(0), level: -1, map: structuredClone(map()), blocks: [] })
      },
      bsend: share,
      bcard: savePuzzle,
      async bcopy(k, b, d) {
        const code = mapCode(map())
        try {
          await navigator.clipboard.writeText(shareURL(code) || display(code))
          $('span', b).textContent = '已複製'
        } catch {
          const r = document.createRange()
          r.selectNodeContents($('.bShare strong', d))
          getSelection().removeAllRanges()
          getSelection().addRange(r)
          $('span', b).textContent = '請複製已選文字'
        }
      },
      bcinema: cinema,
      bSendScore: () => takeHome('send'),
      breel: playFilm,
      bwav: () => download(filename() + '.wav', wave(film.raw)),
      bstills: () => takeHome('stills'),
      bexport: () => takeHome('movie'),
      bproject: () => takeHome('project'),
      babort() {
        cutFilm()
        movieTools()
      },
    }
    let opened = false
    return {
      actions,
      files: exports,
      enter() {
        if (!opened && location.hash.startsWith('#play-')) {
          try {
            const m = decodeMap(location.hash)
            if (!solve(m).count) throw Error('此航道暫時未能通過。')
            state = { ...game(0), map: m, level: -1, blocks: [] }
            solveNow()
          } catch (e) {
            say(e.message)
          }
        }
        opened = true
        fresh()
        layout()
      },
      leave() {
        pause()
      },
      pause() {
        pause()
        if (film?.running) {
          cutFilm()
          movieTools()
        }
      },
      key(e) {
        if (e.repeat || boardDraft) return
        const key = { ArrowUp: 'u', ArrowDown: 'd', ArrowRight: '.' }[e.key]
        if (key) {
          e.preventDefault()
          move(key)
        }
        if (e.key === 'Backspace' && undo.length) {
          e.preventDefault()
          actions.bundo()
        }
        if (e.code === 'Space' && !e.target.closest('button,a')) {
          e.preventDefault()
          play()
        }
      },
    }
  })
}
