// Keep the real scene, controls and focus state in place. No second app, image mirror or storage.
const el = (parent, tag, attrs = {}, label) => {
  const n = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v)
  if (label !== undefined) n.textContent = label
  parent.append(n)
  return n
}
export function blackboard({ scene, tools, svg, commands, caption, stop }) {
  const app = document.querySelector('#app'),
    live = app.querySelector(scene)
  if (!live) return
  const target = app.querySelector(tools)
  const launch = document.createElement('button')
  launch.className = 'square plain demoLaunch'
  launch.type = 'button'
  launch.setAttribute('aria-label', '放大示範')
  launch.setAttribute('aria-keyshortcuts', 'f')
  launch.title = '放大示範 · F'
  launch.innerHTML = svg('Maximize', 18)
  target.insertBefore(launch, target.querySelector('.export'))
  let bar,
    layer,
    canvas,
    pen,
    erase,
    ink,
    forget,
    showPen = false,
    writing = null,
    homeY = 0,
    last,
    watch
  const on = () => !!bar
  function flip() {
    showPen = !showPen
    layer.dataset.draw = showPen ? 'yes' : 'no'
    pen.setAttribute('aria-pressed', String(showPen))
    pen.lastChild.textContent = showPen ? '繼續操作' : '畫筆'
    pen.setAttribute('aria-label', showPen ? '收筆，繼續操作' : '畫筆')
    if (showPen) stop?.()
  }
  function blank() {
    writing = null
    if (ink) ink.clearRect(0, 0, canvas.width, canvas.height)
    if (erase) erase.disabled = true
  }
  function penLayer() {
    canvas = el(layer, 'canvas', { 'aria-hidden': 'true' })
    ink = canvas.getContext('2d')
    const xy = (e) => {
      const r = canvas.getBoundingClientRect()
      return [
        ((e.clientX - r.left) * canvas.width) / r.width,
        ((e.clientY - r.top) * canvas.height) / r.height,
      ]
    }
    function line(ev) {
      if (!writing || writing.id !== ev.pointerId) return
      const [x, y] = xy(ev)
      const thickness = (Math.max(3, Math.min(6, innerWidth / 320)) * canvas.width) / canvas.clientWidth
      ink.lineCap = 'round'
      ink.lineJoin = 'round'
      ink.beginPath()
      ink.moveTo(writing.x, writing.y)
      ink.lineTo(x, y)
      ink.lineWidth = thickness + 3
      ink.strokeStyle = '#16213ccc'
      ink.stroke()
      ink.lineWidth = thickness
      ink.strokeStyle = '#ffdb45'
      ink.stroke()
      writing.x = x
      writing.y = y
      erase.disabled = false
    }
    canvas.onpointerdown = (e) => {
      if (writing || e.button !== 0) return
      e.preventDefault()
      canvas.setPointerCapture(e.pointerId)
      const [x, y] = xy(e)
      writing = { id: e.pointerId, x: x - 0.01, y }
      line(e)
    }
    canvas.onpointermove = (e) => {
      if (!writing) return
      const points = e.getCoalescedEvents?.()
      if (points?.length) for (const p of points) line(p)
      else line(e)
    }
    canvas.onpointercancel =
      canvas.onlostpointercapture =
      canvas.onpointerup =
        (e) => {
          if (writing?.id === e.pointerId) writing = null
        }
  }
  function fit() {
    if (!bar) return
    const rect = bar.getBoundingClientRect()
    app.style.setProperty('--rail', Math.round(rect.height) + 'px')
    const r = app.getBoundingClientRect(),
      dpi = Math.min(devicePixelRatio || 1, 2, 3100 / r.width)
    const width = Math.round(r.width * dpi),
      height = Math.round(r.height * dpi)
    if (width !== canvas.width || height !== canvas.height) {
      canvas.width = width
      canvas.height = height
      blank()
      layer.style.top = rect.height + 'px'
    }
    // Fixed-ratio canvases use their native aspect. The responsive molecule viewer resizes itself.
    const surfaces = [...live.querySelectorAll(':scope canvas[data-big-picture]')]
    if (!surfaces.length) return
    const ratio = surfaces.reduce((a, c) => a + c.height / c.width, 0)
    const panel = live.querySelector('[data-big-player]')
    const room = panel ? Math.ceil(panel.getBoundingClientRect().height) : 0
    const total = Math.min(r.width, Math.max(1, Math.floor((r.height - room - 1) / ratio)))
    if (live.style.getPropertyValue('--live-width') !== total + 'px')
      live.style.setProperty('--live-width', total + 'px')
  }
  function exit() {
    if (!bar) return
    stop?.()
    watch.disconnect()
    forget.disconnect()
    window.removeEventListener('resize', fit)
    bar.remove()
    layer.remove()
    bar = layer = canvas = ink = pen = erase = watch = forget = last = writing = null
    showPen = false
    live.removeAttribute('data-big-live')
    live.style.removeProperty('--live-width')
    for (const n of app.querySelectorAll('[data-big-path]')) n.removeAttribute('data-big-path')
    app.removeAttribute('data-big-path')
    app.style.removeProperty('--rail')
    document.body.classList.remove('dd-screen')
    window.scrollTo(0, homeY)
    launch.focus({ preventScroll: true })
  }
  function enter() {
    if (on() || document.querySelector('dialog[open]')) return
    stop?.()
    homeY = scrollY
    document.body.classList.add('dd-screen')
    live.setAttribute('data-big-live', '')
    for (let n = live.parentElement; n && n !== document.body; n = n.parentElement)
      n.setAttribute('data-big-path', '')
    bar = el(document.body, 'div', { id: 'ddBar', role: 'group', 'aria-label': '黑板示範' })
    const title = el(bar, 'strong', {}, caption)
    const rail = el(bar, 'div', { id: 'ddRail' })
    const btn = (id, text, icon, fn) => {
      const b = el(bar, 'button', { type: 'button', id, 'aria-label': text, title: text })
      b.innerHTML = svg(icon, 18)
      el(b, 'span', {}, text)
      b.onclick = fn
      return b
    }
    pen = btn('ddInk', '畫筆', 'Pencil', flip)
    pen.setAttribute('aria-pressed', 'false')
    erase = btn('ddClear', '清除畫線', 'Eraser', blank)
    erase.disabled = true
    const leave = btn('ddReturn', '退出示範', 'Minimize2', exit)
    layer = el(document.body, 'div', { id: 'ddLayer', 'data-draw': 'no' })
    penLayer()
    const get = (s) => app.querySelector(s)
    const sync = () => {
      if (!bar) return
      const model = commands(get).filter((v) => v && v[0] && get(v[0]) && !get(v[0]).closest('[hidden]'))
      // Never replace the input under a finger drag. Keep the same controls while a model updates.
      const key = model.map((a) => a[0]).join('|')
      let old = document.activeElement?.dataset?.beam
      if (key !== last) {
        rail.replaceChildren()
        for (const [sel, label, fmt] of model) {
          const input = get(sel),
            isRange = input.matches('input[type=range]')
          if (fmt?.list) {
            const l = el(rail, 'label')
            el(l, 'span', {}, label)
            const n = el(l, 'select', { 'aria-label': label, 'data-beam': sel })
            for (const b of input.querySelectorAll(fmt.list))
              el(n, 'option', { value: b.dataset.k }, b.textContent.trim() + ' cm')
            n.onchange = () => {
              if (showPen) flip()
              const b = [...input.querySelectorAll(fmt.list)].find((x) => x.dataset.k === n.value)
              b?.click()
              sync()
            }
          } else if (isRange) {
            const l = el(rail, 'label')
            el(l, 'span', {}, label)
            const n = el(l, 'input', { type: 'range', 'aria-label': label, 'data-beam': sel })
            el(l, 'b')
            n.onchange = () => get(sel)?.dispatchEvent(new Event('change', { bubbles: true }))
            n.oninput = () => {
              const original = get(sel)
              if (!original) return
              original.value = n.value
              original.dispatchEvent(new Event('input', { bubbles: true }))
              sync()
            }
          } else {
            const b = el(rail, 'button', { type: 'button', 'data-beam': sel })
            b.onclick = () => {
              const original = get(sel)
              if (!original || original.disabled) return
              if (showPen) flip()
              original.click()
              sync()
            }
          }
        }
        last = key
        if (old) [...rail.querySelectorAll('[data-beam]')].find((b) => b.dataset.beam === old)?.focus()
      }
      const all = rail.querySelectorAll('[data-beam]')
      model.forEach(([sel, label, fmt], i) => {
        const n = all[i],
          original = get(sel)
        if (fmt?.list) {
          const chosen = original.querySelector('[aria-pressed="true"]')
          if (chosen) {
            n.value = chosen.dataset.k
            n.disabled = chosen.disabled
          }
          return
        }
        n.disabled = original.disabled
        if (n.type === 'range') {
          for (const k of ['min', 'max', 'step', 'value']) if (n[k] !== original[k]) n[k] = original[k]
          const v = fmt ? fmt(original.value) : original.value
          if (n.nextSibling.textContent !== v) n.nextSibling.textContent = v
        } else {
          const text = label || original.textContent.trim()
          if (n.textContent !== text) n.textContent = text
          const pressed = original.getAttribute('aria-pressed')
          if (pressed == null) n.removeAttribute('aria-pressed')
          else n.setAttribute('aria-pressed', pressed)
        }
      })
      title.hidden = rail.childElementCount > 0 && innerWidth < 1050
      rail.hidden = !rail.childElementCount
    }
    forget = new MutationObserver(sync)
    forget.observe(app, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'hidden', 'aria-pressed'],
    })
    sync()
    fit()
    watch = new ResizeObserver(() => {
      if (bar) {
        sync()
        fit()
      }
    })
    watch.observe(bar)
    for (const n of live.querySelectorAll('canvas[data-big-picture]')) watch.observe(n)
    const player = live.querySelector('[data-big-player]')
    if (player) watch.observe(player)
    window.addEventListener('resize', fit)
    leave.focus({ preventScroll: true })
  }
  launch.onclick = enter
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-to-stage]')
    if (!link) return
    link.closest('dialog')?.close()
    enter()
  })
  document.addEventListener('keydown', (e) => {
    if (
      e.defaultPrevented ||
      e.isComposing ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.repeat ||
      document.querySelector('dialog[open]')
    )
      return
    if (e.key === 'Escape' && on()) {
      e.preventDefault()
      exit()
      return
    }
    if (e.target.closest?.('input,textarea,select,[contenteditable=true]')) return
    if (e.key.toLowerCase() === 'f') {
      e.preventDefault()
      if (on()) exit()
      else enter()
    }
  })
}
