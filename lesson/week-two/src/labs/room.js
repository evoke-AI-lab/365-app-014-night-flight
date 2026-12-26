// icons: Store BookOpenText WandSparkles GalleryHorizontalEnd PenLine Palette UsersRound Send Sparkles Music2 Disc3 Sun Compass MapPin Trees Trophy Camera Aperture Focus Hourglass Timer Shuffle Vote UserRound Flag PlayCircle Rocket Wind Star Puzzle Plane Gamepad2 Medal Route CodeXml SquarePen FolderOpen Maximize2 Minimize2 Undo2 Redo2 Type Eye Blocks Copy LocateFixed CheckCheck ArrowDownToLine CopyPlus PlusCircle ScanEye Pause CircleHelp Volume2 VolumeX Film Keyboard CircleDot HandHeart Paintbrush Shapes ChevronRight ArrowUpRight CloudLightning Shield RotateCw SquareScissors Shuffle Eraser Scissors ImagePlus MessagesSquare MousePointer2 ChevronDown ListRestart Repeat Layers Layers3 Trash2 CalendarDays ClipboardCheck ChartNoAxesColumn Boxes PencilLine FileJson Grid2X2 Expand Combine AudioLines NotebookPen Images SquareStack AlignHorizontalSpaceAround RefreshCw LampDesk SunMedium Map Grid3X3 Lightbulb Barcode
import {
  $,
  $$,
  product,
  esc,
  ico,
  logo,
  sheet,
  files,
  say,
  taskId,
  paper,
  label,
  rect,
  png,
  download,
  getFile,
  classicState,
} from '../ui.js'
import { classSearch } from '../demos.js'
export const ic = ico
export const txt = esc
export const fire = (act, t, i = '', cls = '', props = '') =>
  `<button type="button" class="rBtn ${cls}" data-do="${esc(act)}" aria-label="${esc(t)}" ${props}>${i ? ico(i, 18) : ''}<span>${esc(t)}</span></button>`
export const chip = (act, t, pressed, i = '') =>
  fire(act, t, i, 'cChoice', 'aria-pressed="' + !!pressed + '"')
export const num = (n, a, b) => Number.isInteger(n) && n >= a && n <= b
export const lim = (n, a, b) => Math.max(a, Math.min(b, n))
export const panel = (title, html, foot = '', style = '') => sheet(title, html, foot, 'w4panel ' + style)
export const note = (title, html) => panel(title, `<div class="rProse">${html}</div>`)
export const lineNote = (items) =>
  items.map(([title, t]) => `<section><h3>${esc(title)}</h3><p>${esc(t)}</p></section>`).join('')
export function range(name, title, val, min, max, step = 1, display = val) {
  return `<label class="rRange"><span>${esc(title)}</span><output id="${name}Val">${esc(display)}</output><input id="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${esc(title)}"></label>`
}
export const dataFile = (id, data, name) =>
  download(name + '.json', JSON.stringify({ product: id, version: 1, data }), 'application/json')
export async function unpack(f, id, valid, max = 150000) {
  if (!f || f.size > max) throw Error('檔案過大。請選擇本活動的工作檔。')
  let obj
  try {
    obj = JSON.parse(await f.text())
    if (obj?.product === id && obj?.version === 1 && valid(obj.data)) return obj.data
  } catch {}
  throw Error('無法辨認工作檔，原有內容已保留。')
}
export const readFile = (id, valid, receive, max = 150000) =>
  getFile('.json,application/json', async (f) => receive(await unpack(f, id, valid, max)), max)
export function loadImg(src) {
  return new Promise((ok, fail) => {
    let i = new Image()
    i.onload = () => ok(i)
    i.onerror = () => fail(Error('圖片未能載入。'))
    i.src = src
  })
}
export const pt = (e, can) => {
  let b = can.getBoundingClientRect()
  return [((e.clientX - b.left) / b.width) * can.width, ((e.clientY - b.top) / b.height) * can.height]
}
export function bindDrag(can, down, move, up) {
  let id
  can.addEventListener('pointerdown', (e) => {
    if (id != null || e.button > 0 || down(...pt(e, can), e) === false) return
    id = e.pointerId
    can.setPointerCapture(id)
    e.preventDefault()
  })
  can.addEventListener('pointermove', (e) => {
    if (e.pointerId === id) move(...pt(e, can), e)
  })
  function stop(e) {
    if (e.pointerId === id) {
      id = null
      up?.(...pt(e, can), e)
    }
  }
  for (let k of ['pointerup', 'pointercancel', 'lostpointercapture']) can.addEventListener(k, stop)
}
export function mount(meta, make) {
  const old = $('#app'),
    main = document.createElement('div')
  main.id = 'w4'
  main.hidden = true
  main.className = 'r-' + product.id
  old.after(main)
  const home = false
  const back = '/'
  main.innerHTML = `<header class="rBar"><div class="rBarIn"><div class="rID">${home ? '<a href="' + back + '" aria-label="返回第二週" title="返回第二週">' + logo + '</a>' : logo}<div><h1>${esc(product.name)}</h1><small>DD365　/　0${String(product.day).padStart(2, '0')}　/　${esc(product.subject)}</small></div></div><nav>${fire('@help', '教師手記', 'BookOpen', 'deskText') + fire('@lab', meta.lab, meta.icon || 'Blocks') + fire('@out', '作品', 'Download', 'rMain deskText')}</nav></div></header>
 <main class="rWrap" tabindex="-1"><div id="rWorkspace"></div></main>`
  const ret = document.createElement('button')
  ret.className = 'rReturn'
  ret.type = 'button'
  ret.innerHTML = ico('ArrowLeft', 16) + '<span>' + esc(meta.name) + '</span>'
  $('main', old).prepend(ret)
  let room,
    started = false
  const state = classicState()
  const host = $('#rWorkspace', main)
  const api = {
    main,
    host,
    read: () => structuredClone(state.save()),
    write: (o) => state.load(structuredClone(o)),
    alive: () => !main.hidden,
    lab: openLab,
    show: activate,
  }
  function activate(focus = true) {
    state.before?.()
    old.hidden = true
    main.hidden = false
    document.body.classList.add('inRoom')
    if (!started) {
      started = true
      room = make(api)
    }
    room?.enter?.()
    if (focus) $('.rWrap', main).focus({ preventScroll: true })
    scrollTo(0, 0)
  }
  function openLab() {
    room?.leave?.()
    document.body.classList.remove('inRoom')
    old.hidden = false
    main.hidden = true
    room?.send?.()
    window.dispatchEvent(new Event('resize'))
    scrollTo(0, 0)
    ret.focus({ preventScroll: true })
  }
  ret.onclick = () => activate()
  document.addEventListener(
    'keydown',
    (e) => {
      if (
        main.hidden ||
        $('dialog[open]') ||
        e.target.closest?.('input,textarea,select,[contenteditable=true]') ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return
      if (e.key.toLowerCase() === 'f' || product.id === 'bird') {
        e.stopPropagation()
        room?.key?.(e)
      }
    },
    true,
  )
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !main.hidden) room?.pause?.()
  })
  document.addEventListener('click', async (e) => {
    let el = e.target.closest('[data-do]')
    if (main.hidden || !el || el.disabled) return
    let [action, ...params] = el.dataset.do.split(':'),
      dialog = el.closest('dialog')
    try {
      if (action === '@help') {
        room.pause?.()
        note(
          '教師手記 · ' + meta.name,
          lineNote(meta.notes) +
            `<aside>${esc(meta.lab)}內有研究來源和投影題目。檔案只在本機處理，請在離開前另存作品。</aside>`,
        )
      } else if (action === '@lab') openLab()
      else if (action === '@out') {
        room.pause?.()
        files('作品與工作檔', room.files(), '<p class="subtle">請在離開前儲存。作品只在本機處理。</p>')
      } else if (action === '@close') dialog?.close()
      else if (Object.hasOwn(room.actions, action)) await room.actions[action](params[0], el, dialog, params)
    } catch (err) {
      say(err.message || '請重新嘗試。')
      if (err instanceof TypeError || err instanceof ReferenceError) console.error(err)
    }
  })
  if (
    !location.hash ||
    taskId() === 'STUDIO' ||
    location.hash.startsWith('#play-') ||
    (product.id === 'sun' && location.hash.startsWith('#pitch-')) ||
    (product.id === 'vote' && location.hash.startsWith('#shade-')) ||
    (product.id === 'lens' &&
      (location.hash === '#ice' || /^#studio-sign-[a-f0-9]{32}$/.test(location.hash)))
  )
    activate(false)
}
