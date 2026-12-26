// icons: ArrowLeft ArrowRight ArrowUp ArrowDown ArrowUpRight Check CheckCheck X ChevronRight ChevronLeft ChevronDown ChevronUp Undo2 Redo2 RotateCcw Download Upload FileJson FileText FolderOpen Image Printer Save Info CircleHelp Maximize2 Minimize2 Maximize Minimize Link Copy Check Library BookOpen Settings2 Play Pause Square RefreshCw Lightbulb SlidersHorizontal Share2 QrCode Presentation StepForward StepBack Eye EyeOff Ruler Clock3 CircleCheck CircleAlert FileDown Hand Pointer Plus Minus Pencil Trash2 Repeat2
import { notebook, bindNotes } from '../../isomers/src/evidence.js'
import { research } from './research.js'
import qrcode from 'qrcode-generator'
import { bigView } from './teach.js'
import { lookup } from './lineup.js'
import { demoSearch, classSearch } from './demos.js'
export const product = lookup[__APP__],
  logo = __BRAND__
const icons = __ICONS__
export const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => Array.from(e.querySelectorAll(s))
export const esc = (s) =>
  String(s ?? '').replace(
    /[<>"'&]/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '&': '&amp;' })[c],
  )
export const clamp = (v, a, b) => Math.min(b, Math.max(v, a)),
  mix = (a, b, t) => a + (b - a) * t
export const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export function ico(n, w = 18) {
  if (!icons[n]) throw Error(n)
  return `<svg width="${w}" height="${w}" class="ic" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`
}
export function btn(act, label, icon = '', classes = '', extra = '') {
  const square = classes.split(' ').includes('square')
  return `<button type="button" aria-label="${esc(label)}" class="${classes}" data-act="${act}" ${square ? 'title="' + esc(label) + '"' : ''} ${extra}>${icon ? ico(icon) : ''}${square ? '' : '<span>' + esc(label) + '</span>'}</button>`
}
export const press = (node, b) => node.setAttribute('aria-pressed', String(b))
export const tabs = (list, cur, key = 'tab') =>
  `<div class="tabs">${list.map(([k, t, i]) => btn(key, t, i || '', '', `data-k="${esc(k)}" aria-pressed="${cur === k}"`)).join('')}</div>`
export function sheet(title, body, footer = '', cls = '') {
  const d = document.createElement('dialog')
  d.className = cls
  d.setAttribute('aria-label', title)
  d.innerHTML = `<header><h2>${esc(title)}</h2>${btn('_close', '關閉', 'X', 'square quiet')}</header><div class="dBody">${body}</div>${footer ? '<footer>' + footer + '</footer>' : ''}`
  document.body.append(d)
  d.addEventListener('close', () => d.remove(), { once: true })
  d.onclick = (e) => {
    if (e.target === d) {
      let b = d.getBoundingClientRect()
      if (e.clientX < b.x || e.clientX > b.right || e.clientY < b.y || e.clientY > b.bottom) d.close()
    }
  }
  d.showModal()
  return d
}
let toast
export function say(msg) {
  clearTimeout(toast)
  const n = $('#notice')
  n.textContent = msg
  n.classList.add('visible')
  toast = setTimeout(() => n.classList.remove('visible'), 3500)
}
export function download(name, data, type = 'application/octet-stream') {
  const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }))
  const a = document.createElement('a')
  a.download = name
  a.href = u
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(u), 60000)
}
export function getFile(accept, callback, max = 2e6) {
  const inp = document.createElement('input')
  inp.type = 'file'
  inp.accept = accept
  inp.onchange = async () => {
    const f = inp.files?.[0]
    if (!f) return
    try {
      if (f.size > max) throw Error('檔案過大。請縮短錄音或使用較小的檔案。')
      await callback(f)
    } catch (e) {
      say(e instanceof SyntaxError ? '無法讀取檔案，請使用原有工作檔。' : e.message || '請檢查檔案內容。')
    }
  }
  inp.click()
}
export function png(name, canvas) {
  canvas.toBlob((b) => (b ? download(name + '.png', b) : say('未能轉為圖片。')), 'image/png')
}
export const family =
  '-apple-system, BlinkMacSystemFont, "PingFang HK","Microsoft JhengHei","Noto Sans TC",sans-serif'
export function paper(w, h) {
  const can = document.createElement('canvas')
  can.width = w
  can.height = h
  return can.getContext('2d')
}
export function rect(c, x, y, w, h, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x, y, w, h, Math.max(0, r))
  c.fill()
}
export function label(c, t, x, y, size, color, align = 'left', wt = 600, max = 5000) {
  c.font = wt + ' ' + size + 'px ' + family
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(t, x, y, max)
}
export function dot(c, x, y, r, fill) {
  c.fillStyle = fill
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}
export function line(c, p, col, w = 1, dash = []) {
  c.beginPath()
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.lineWidth = w
  c.strokeStyle = col
  c.setLineDash(dash)
  c.stroke()
  c.setLineDash([])
}
export function poly(c, points, color) {
  c.beginPath()
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.closePath()
  c.fillStyle = color
  c.fill()
}
export function grad(c, y, h, ...cols) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  cols.forEach((s, i) => g.addColorStop(i / (cols.length - 1), s))
  return g
}
export function roundedClip(c, x, y, w, h, r = 0) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.clip()
}
export function prepare(canvas, w, h, scale = 2) {
  const ww = Math.round(w * scale),
    hh = Math.round(h * scale)
  if (canvas.width !== ww || canvas.height !== hh) {
    canvas.width = ww
    canvas.height = hh
  }
  const c = canvas.getContext('2d')
  c.setTransform(scale, 0, 0, scale, 0, 0)
  c.clearRect(0, 0, w, h)
  return c
}
export function shareImage(canvas, title, caption, credit = '') {
  const w = 1600,
    h = Math.round(Math.min(1430, (w * canvas.height) / canvas.width)),
    ctx = paper(w, h + 280)
  rect(ctx, 0, 0, w, h + 280, 0, '#f9faf5')
  label(ctx, 'DD365   /   ' + product.name, 58, 69, 36, '#007667')
  label(ctx, product.subject, w - 58, 69, 32, '#4a6566', 'right')
  ctx.drawImage(canvas, 0, 128, w, h)
  label(ctx, title, 58, 186 + h, 42, '#122e37', 'left', 730, w - 116)
  label(ctx, caption, 58, 237 + h, 28, '#395c60', 'left', 500, credit ? 680 : w - 116)
  if (credit) label(ctx, credit, w - 58, 237 + h, 23, '#50635f', 'right', 500, 780)
  png(product.name, ctx.canvas)
}
export function coords(ev, can, w, h) {
  let b = can.getBoundingClientRect()
  return [((ev.clientX - b.left) * w) / b.width, ((ev.clientY - b.top) * h) / b.height]
}
export function pointer(el, get, move, up) {
  let active
  el.onpointerdown = (e) => {
    if (active || e.button !== 0) return
    const detail = get(e)
    if (detail == null || detail === false) return
    active = { id: e.pointerId, detail }
    el.setPointerCapture(e.pointerId)
    if (e.cancelable) e.preventDefault()
  }
  el.onpointermove = (e) => {
    if (e.pointerId === active?.id) move(e, active.detail)
  }
  el.onpointerup =
    el.onpointercancel =
    el.onlostpointercapture =
      (e) => {
        if (e.pointerId === active?.id) {
          let k = active
          active = null
          up?.(e, k.detail)
        }
      }
}
export function files(title, entries, extra = '') {
  const d = sheet(
    title,
    `<div class="filelist">${entries
      .filter(Boolean)
      .map(
        ([a, b, c], i) =>
          `<button data-file="${i}">${ico(c || 'Download', 22)}<span><b>${esc(a)}</b><small>${esc(b)}</small></span>${ico('ChevronRight', 17)}</button>`,
      )
      .join('')}</div>${extra}`,
  )
  $$('[data-file]', d).forEach(
    (b, i) =>
      (b.onclick = async () => {
        d.close()
        try {
          await entries.filter(Boolean)[i][3]()
        } catch (e) {
          say(e.message)
        }
      }),
  )
  return d
}
let config
export const workOut = () => [
  '另存工作檔',
  'JSON · 下次繼續使用，或交給教師',
  'Save',
  () =>
    download(
      product.name + '-工作檔.json',
      JSON.stringify({ app: product.id, edition: 1, work: config.save() }),
      'application/json',
    ),
]
export const workIn = () => [
  '開啟工作檔',
  '以已儲存的 JSON 檔案取代本頁進度',
  'FolderOpen',
  () =>
    getFile('.json,application/json', async (f) => {
      const o = JSON.parse(await f.text())
      if (o?.app !== product.id || o.edition !== 1) throw Error('請選擇「' + product.name + '」工作檔。')
      try {
        config.load(o.work)
      } catch {
        throw Error('工作檔內容不完整，請檢查原檔。')
      }
      say('已開啟工作檔。')
    }),
]
export function actionMap(map) {
  document.addEventListener('click', async (e) => {
    let b = e.target.closest('[data-act]')
    if (!b || b.disabled) return
    let a = b.dataset.act,
      d = b.closest('dialog')
    if (a === '_close') {
      d?.close()
      return
    }
    try {
      if (map[a]) await map[a](b.dataset.k, b, d, e)
    } catch (error) {
      say('未能完成。' + error.message)
      console.error(error)
    }
  })
}
export function taskId() {
  const m = decodeURIIfSafe(location.hash.slice(1)).toUpperCase()
  return m.length < 18 ? m : ''
}
function decodeURIIfSafe(s) {
  try {
    return decodeURIComponent(s)
  } catch {
    return ''
  }
}
export function tasks(title, items, cur, choose, note = '選擇新題會取代目前的練習。你可以先另存工作檔。') {
  const d = sheet(
    title,
    `<div class="options">${items.map(([id, name, desc]) => `<button data-choice="${esc(id)}" aria-pressed="${cur === id}"><span class="taskid">${esc(id)}</span><span><b>${esc(name)}</b><small>${esc(desc)}</small></span>${ico(cur === id ? 'Check' : 'ChevronRight')}</button>`).join('')}</div><p class="subtle">${esc(note)}</p>`,
    '',
    'taskSheet',
  )
  $$('[data-choice]', d).forEach(
    (b) =>
      (b.onclick = () => {
        d.close()
        choose(b.dataset.choice)
      }),
  )
  return d
}
export function board(id, question, task, more = '', studentId = id) {
  const u = new URL(location.href),
    host = u.hostname.toLowerCase().replace(/\.$/, '')
  const online =
    /^https?:$/.test(u.protocol) &&
    !!host &&
    !['localhost', '[::]', '[::1]'].includes(host) &&
    !host.endsWith('.localhost') &&
    !/^(?:127|0)\./.test(host) &&
    !u.username &&
    !u.password &&
    ['', '?week=2', classSearch, demoSearch].includes(u.search)
  // Only a public lesson number goes in the link. Never pass on a teacher's
  // demonstration state or a query string from the current page.
  u.hash = studentId
  u.search = ''
  u.username = ''
  u.password = ''
  let code = ''
  if (online && u.href.length <= 360) {
    const qr = qrcode(0, 'M')
    qr.addData(u.href)
    qr.make()
    code = qr.createSvgTag({ cellSize: 5, margin: 20, scalable: true })
  }
  const d = sheet(
    '投影題目',
    `<div class="projection"><div><span class="kicker">DD365　/　${product.name}</span><h3>${esc(question)}</h3><p>${esc(task)}</p><div class="bigcode">${esc(id)}</div></div>${code ? '<figure>' + code + '<figcaption>掃碼開啟同一題</figcaption></figure>' : ''}</div><p class="subtle">${more ? esc(more) + ' ' : ''}${code ? '網址只包含題號。' : '學生開啟同一個 Web App，在題庫選擇上方的題號。'} 答案不會同步。</p>`,
    (online ? btn('_copylink', '複製題目網址', 'Link') : '') +
      '<button data-to-stage>' +
      ico('Maximize') +
      '放大示範</button>' +
      btn('_close', '開始', 'Play', 'primary'),
    'board',
  )
  const b = $('[data-act=_copylink]', d)
  if (b)
    b.onclick = async () => {
      try {
        await navigator.clipboard.writeText(u.href)
        b.innerText = '已複製'
      } catch {
        const t = document.createElement('input')
        t.value = u.href
        t.readOnly = true
        $('.dBody', d).append(t)
        t.select()
      }
    }
}
export function shell(args) {
  config = args
  const { body, extra = '', help = [], actions = {}, before, draw } = args
  const home = false
  const back = '/'
  $('#app').innerHTML =
    `<header class="top"><div class="topin"><div class="brand">${home ? '<a href="' + back + '" title="返回第二週" aria-label="返回第二週">' + logo + '</a>' : logo}<div><h1>${product.name}</h1><span>DD365 <b class="daySerial">${String(product.day).padStart(3, '0')}</b>　/　${product.subject}</span></div></div><div class="topend">${extra}${args.top || ''}${args.choices ? btn('_tasks', args.listName || '換題', 'Library', 'normal', 'title="' + esc(args.listName || '換題') + '"') : ''}${args.project ? btn('_project', '投影題目', 'Presentation', 'square') : ''}${btn('_export', '匯出', 'Download', 'primary export', 'title="匯出及開檔"')}${btn('_help', '研究與用法', 'BookOpen', 'readerButton', 'title="教學研究與操作指南"')}</div></div></header><main>${body}</main>`
  const stop = (fn) => () => {
    before?.()
    fn()
  }
  actionMap({
    ...actions,
    _tasks: stop(args.choices),
    _project: stop(args.project),
    _export: stop(() =>
      files(
        '匯出及開檔',
        [...args.outputs(), ...(args.save ? [workOut(), workIn()] : [])],
        '<p class="subtle">資料只在本機處理。關閉分頁前，請另存要保留的作品。</p>',
      ),
    ),
    _help: stop(() =>
      bindNotes(
        sheet(
          '研究與用法 · ' + product.name,
          notebook(
            research[product.id],
            `<div class="help"><h3>電子黑板示範</h3><p>按右上角的放大圖示、投影題目中的「放大示範」或 F 鍵，即可放大操作區。使用畫筆圈出預測位置，再按「繼續操作」。筆跡只顯示在畫面上，不會寫入工作檔。旋轉螢幕或退出時，筆跡會清除。按 Esc 退出。</p>${help.map(([title, copy]) => `<h3>${esc(title)}</h3><p>${esc(copy)}</p>`).join('')}<h3>私隱與版本</h3><p>DD365 2027　·　社群版 3.0　·　MIT 程式碼。毋須登入、API 或上載。本頁不會自動儲存，請在離開前匯出作品。資料及素材權屬見配套說明。</p></div>`,
          ),
          '',
          'notebook',
        ),
      ),
    ),
  })
  draw?.()
  bigView(product, ico, before)
  // An example is only set up on the explicitly linked lesson, after a fresh
  // navigation. Opening an existing task/work file never pre-fills its data.
  if (args.demo && taskId() === args.demo[0] && location.search === demoSearch) args.demo[1](actions)
}

export function classicState() {
  return config
}
