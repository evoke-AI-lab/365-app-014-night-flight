import { poly, rect, line, dot, grad, prepare, label, clamp, mix, roundedClip } from '../ui.js'
import { flyStage } from './paperflight.js'
let fly3,
  attempted = false
const pi = Math.PI,
  W = 1100,
  H = 646
const x = (v) => 102 + v * 99,
  y = (v) => 128 + v * 70
const pseudo = (n) => {
  const z = Math.sin(n * 4781.157) * 794.2
  return z - Math.floor(z)
}
function halo(c, a, b, r, col) {
  const gr = c.createRadialGradient(a, b, 0, a, b, r)
  gr.addColorStop(0, col)
  gr.addColorStop(1, col.slice(0, 7) + '00')
  rect(c, a - r, b - r, r * 2, r * 2, 0, gr)
}
function city(c) {
  rect(c, 0, 0, W, H, 0, grad(c, 0, 555, '#0c1c40', '#133a63', '#685685', '#ff9766'))
  halo(c, 830, 150, 252, '#f4ae677a')
  for (let i = 0; i < 209; i++) {
    let j = pseudo(i + 164) * W,
      v = pseudo(i + 222) * 355
    dot(c, j, v, pseudo(i + 12) * 1.36, '#fafff6a8')
    if (i % 22 === 0) {
      line(
        c,
        [
          [j - 4, v],
          [j + 4, v],
        ],
        '#ffffff94',
        1,
      )
      line(
        c,
        [
          [j, v - 4],
          [j, v + 4],
        ],
        '#ffffff99',
        1,
      )
    }
  }
  dot(c, 845, 140, 62, '#ffe8b3')
  dot(c, 860, 149, 44, '#fff3c933')
  for (let i = 0; i < 19; i++) {
    const cx = pseudo(i + 351) * W,
      cy = pseudo(i) * 279 + 60,
      dx = pseudo(i) * 130 + 35
    c.beginPath()
    c.moveTo(cx, cy)
    c.bezierCurveTo(cx + dx * 0.21, cy - 9, cx + dx * 0.64, cy - 21, cx + dx * 0.83, cy - 10)
    c.lineTo(cx + dx, cy)
    c.closePath()
    c.fillStyle = '#ffc9af24'
    c.fill()
  }
  for (let j = 0; j < 3; j++) {
    const p = [[0, 540]]
    for (let i = 0; i <= 92; i++) {
      const a = i / 92
      p.push([
        a * W,
        407 -
          43 * Math.sin(7 * a) -
          63 * Math.cos(12 * a + j) +
          28 * j +
          Math.sin(a * 33 + j) * 11 +
          pseudo(i + 54 * j) * 9,
      ])
    }
    p.push([W, 540])
    poly(c, p, ['#474678', '#3d436d', '#283964'][j])
  }
  for (let i = 0; i < 115; i++) {
    const a = pseudo(i) * W,
      b = pseudo(i + 242) * 34 + 436
    rect(c, a, b, 2, 2, 0, '#ffc77c')
  }
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 34; i++) {
      const t = pseudo(i + 102 * j),
        w = 21 + 28 * t,
        a = i * 36 - j * 14,
        b = 387 + pseudo(90 + i * 41 + j) * 105 + 51 * j
      const col = j === 1 ? '#162946' : '#27375e'
      rect(c, a, b, w, 565 - b, 0, col)
      rect(c, a + w * 0.6, b, w * 0.36, 559 - b, 0, j ? '#122042' : '#293960')
      rect(c, a + 6, b - 7, w * 0.55, 7, 0, col)
      for (let k = 0; k < (w - 6) / 6; k++)
        for (let h = b + 7; h < 548; h += 9) {
          const val = pseudo(i * 121 + k * 76 + h)
          if (val < 0.4) continue
          rect(
            c,
            a + 2 + k * 6,
            h,
            3.9,
            4,
            0,
            val < 0.59 ? '#62b1c4' : val < 0.8 ? '#575e85' : val < 0.95 ? '#ef9974' : '#fddd94',
          )
        }
    }
  rect(c, 250, 373, 68, 182, 0, '#1c3158')
  for (let i = 0; i < 13; i++) {
    let a = 251 + i * 5
    line(
      c,
      [
        [a, 348 + Math.abs(6 - i) * 3],
        [a, 556],
      ],
      i % 3 ? '#234065' : '#5094ad',
      3,
    )
    rect(c, a, 348 + Math.abs(6 - i) * 3, 3, 19, 0, '#86dbe3')
  }
  for (let j = 0; j < 20; j++)
    line(
      c,
      [
        [251, 380 + 8 * j],
        [315, 380 + 8 * j],
      ],
      '#8dbad060',
      2,
    )
  let bx = 737
  poly(
    c,
    [
      [bx, 553],
      [bx, 393],
      [bx + 33, 354],
      [bx + 80, 443],
      [bx + 80, 556],
    ],
    '#112344',
  )
  line(
    c,
    [
      [bx, 396],
      [bx + 33, 354],
      [bx + 80, 443],
      [bx, 515],
      [bx, 396],
      [bx + 79, 477],
      [bx, 548],
    ],
    '#90dccc',
    2.1,
  )
  line(
    c,
    [
      [bx + 33, 328],
      [bx + 33, 526],
    ],
    '#b9d8df',
    2,
  )
  dot(c, bx + 33, 327, 3, '#ff886c')
  rect(c, 0, 552, W, H - 552, 0, grad(c, 552, 95, '#215277', '#142944'))
  for (let i = 0; i < 350; i++) {
    let a = pseudo(i + 252) * W,
      b = pseudo(i + 337) * 89 + 551
    line(
      c,
      [
        [a, b],
        [a + pseudo(i + 88) * 28, b],
      ],
      ['#ffc66f80', '#a2eff476', '#e378657a', '#6aaacc90'][i % 4],
      0.5 + pseudo(i) * 2.5,
    )
  }
  for (let i = 0; i < 48; i++) {
    const a = pseudo(1 + i) * W
    dot(c, a, 552, 2.1, i % 4 ? '#f8ce95' : '#f9efca')
    halo(c, a, 552, 12, '#ffb74e88')
  }
}
let cache
function junk(c, a, b) {
  c.save()
  c.translate(a, b)
  for (let j of [1, 0, 2]) {
    const px = 27 * j - 22,
      h = j === 1 ? 76 : j === 2 ? 56 : 43
    line(
      c,
      [
        [px, 0],
        [px, -h - 6],
      ],
      '#081934',
      2.6,
    )
    for (let k = 0; k < 5; k++) {
      let lo = -h + (k * h) / 5
      poly(
        c,
        [
          [px, lo],
          [px + 19 + k * 1.9, lo + 3],
          [px + 22 + k * 2, lo + h / 5],
          [px, lo + h / 5 - 1],
        ],
        k % 2 ? '#d0483c' : '#e97644',
      )
    }
  }
  poly(
    c,
    [
      [-49, -8],
      [57, -11],
      [43, 7],
      [-29, 7],
    ],
    '#091833',
  )
  for (let k = -2; k <= 3; k++) {
    dot(c, k * 10, -6, 2, '#ffe09e')
  }
  c.restore()
}
function star(c, xx, yy, r, t, outline = false) {
  c.save()
  c.translate(xx, yy)
  c.rotate(0.09 * Math.sin(t))
  const pts = Array.from({ length: 10 }, (_, i) => [
    Math.sin((i * pi) / 5) * r * (i % 2 ? 0.52 : 1),
    -Math.cos((i * pi) / 5) * r * (i % 2 ? 0.52 : 1),
  ])
  if (!outline) halo(c, 0, 0, r * 2.15, '#ffab31b2')
  poly(c, pts, outline ? '#ffffff16' : '#ffe879')
  c.lineWidth = 2.5
  c.strokeStyle = outline ? '#f1da9444' : '#fffabc'
  c.stroke()
  if (!outline) for (let i = 0; i < 10; i += 2) poly(c, [[0, 0], pts[i], pts[(i + 1) % 10]], '#ffb73b')
  c.restore()
}
function storm(c, a, b) {
  c.save()
  c.translate(a, b)
  halo(c, 0, 3, 40, '#e482d16b')
  dot(c, -13, 0, 14, '#c9caef')
  dot(c, 4, -7, 19, '#f8edff')
  dot(c, 17, 0, 14, '#deccf5')
  rect(c, -18, -8, 41, 22, 9, '#cbbceb')
  poly(
    c,
    [
      [-1, -3],
      [12, -3],
      [3, 9],
      [14, 9],
      [-9, 33],
      [-3, 17],
      [-13, 17],
    ],
    '#ff8050',
  )
  c.restore()
}
function shield(c, a, b) {
  c.save()
  c.translate(a, b)
  halo(c, 0, 0, 37, '#46effac9')
  poly(
    c,
    [
      [0, -26],
      [21, -17],
      [19, 10],
      [0, 25],
      [-19, 10],
      [-21, -17],
    ],
    '#18aeb5',
  )
  c.lineWidth = 3
  c.strokeStyle = '#d3fff5'
  c.stroke()
  line(
    c,
    [
      [-9, -1],
      [-2, 7],
      [12, -8],
    ],
    '#fffcde',
    5,
  )
  c.restore()
}
function crane(c, a, b, tilt, t) {
  c.save()
  c.translate(a, b)
  c.rotate(tilt)
  c.scale(0.79, 0.79)
  halo(c, 1, -4, 68, '#fffec252')
  const flap = 11 * Math.sin(t * 10)
  poly(
    c,
    [
      [-26, 0],
      [3, -14],
      [28, -67 + flap],
      [20, 11],
    ],
    '#e2c8aa',
  )
  poly(
    c,
    [
      [-71, -17],
      [6, 14],
      [26, 3],
      [-14, -2],
    ],
    '#ffcf7c',
  )
  poly(
    c,
    [
      [-54, -56 - flap],
      [12, -1],
      [5, 16],
    ],
    '#fff5d7',
  )
  poly(
    c,
    [
      [-54, -56 - flap],
      [-10, 7],
      [-34, -2],
    ],
    '#b3dcd7',
  )
  poly(
    c,
    [
      [-25, 1],
      [8, 19],
      [29, -1],
    ],
    '#f8e0ae',
  )
  poly(
    c,
    [
      [-28, 2],
      [9, 18],
      [3, 3],
    ],
    '#ff8547',
  )
  poly(
    c,
    [
      [4, 7],
      [40, -35],
      [32, -7],
      [9, 19],
    ],
    '#faffeb',
  )
  poly(
    c,
    [
      [39, -35],
      [61, -17],
      [34, -20],
    ],
    '#ffc25f',
  )
  poly(
    c,
    [
      [4, 7],
      [40, -35],
      [25, -11],
    ],
    '#7ec6c4',
  )
  dot(c, 39, -25, 1.7, '#204458')
  c.restore()
}
const heart = (c, x, y, color) => {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.moveTo(0, 13)
  c.bezierCurveTo(-33, -9, -9, -23, 0, -10)
  c.bezierCurveTo(8, -22, 33, -9, 0, 13)
  c.fillStyle = color
  c.fill()
  c.restore()
}
function gate(c, t, won) {
  const a = x(9),
    col = won ? '#fff49d' : '#68f5db'
  c.save()
  c.shadowColor = col
  c.shadowBlur = 13
  c.globalAlpha = 0.68
  c.strokeStyle = col
  c.lineWidth = 4
  c.beginPath()
  c.ellipse(a, 263, 41, 200, 0, 0, 2 * pi)
  c.stroke()
  for (let i = 0; i < 26; i++) {
    const z = t + (i * 2 * pi) / 26
    dot(c, a + 41 * Math.cos(z), 263 + 200 * Math.sin(z), 2.8, col)
  }
  c.restore()
}
export function drawFlight(
  canvas,
  m,
  state,
  prev = state,
  fraction = 1,
  path = [],
  time = 0,
  trace = false,
  ride = false,
  repaint,
  detail = false,
) {
  if (!attempted) {
    attempted = true
    try {
      fly3 = flyStage(repaint)
    } catch (e) {
      console.warn(e.message)
    }
  }
  if (fly3) {
    try {
      const c = fly3(canvas, m, state, prev, fraction, path, time, trace, ride, detail)
      if (c) {
        c.save()
        hud(c, m, state, prev, fraction, mix(prev.x, state.x, fraction), ride || detail)
        return true
      }
    } catch (e) {
      console.warn(e.message)
      fly3 = null
    }
  }
  if (!cache) {
    cache = document.createElement('canvas')
    city(prepare(cache, W, H, 1.6))
  }
  const c = prepare(canvas, W, H, 1.6)
  c.save()
  c.drawImage(cache, 0, 0, W, H)
  const at = mix(prev.x, state.x, fraction)
  junk(c, 688 - at * 12, 610)
  if (!m.film) {
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 5; j++) {
        const a = x(i),
          b = y(j)
        dot(c, a, b, j === 2 ? 3.6 : 2.8, '#e3feff69')
      }
    for (let i = 0; i < 10; i++) {
      const a = x(i)
      if (trace || Math.abs(at - i) < 0.61)
        line(
          c,
          [
            [a, 91],
            [a, 458],
          ],
          '#b8e5fa38',
          1.4,
          [6, 5],
        )
      dot(c, a, 474, 15, Math.round(at) === i ? '#9cf4db' : '#092244b5')
      label(c, i, a, 475, 18, Math.round(at) === i ? '#083038' : '#caf4ed', 'center', 700)
    }
  }
  gate(c, time, state.end === '到達')
  if (m.id === 'B04')
    for (let i of [3, 6, 9]) {
      let gx = x(i)
      for (let k = 0; k < 3; k++)
        line(
          c,
          [
            [gx - 10, 225 + k * 52],
            [gx, 216 + k * 52],
            [gx + 10, 225 + k * 52],
          ],
          '#92f3e1ad',
          4,
        )
    }
  for (const [i, j, k] of m.items) {
    const combined = m.items.some(([x, y, t]) => x === i && y === j && t !== k)
    const a = x(i) + (combined ? (k === 'shield' ? -18 : 20) : 0),
      b = y(j)
    const done = path.some(
      (p) => p.x === i && p.land === j && p.x <= state.x && (p.x < state.x || fraction > 0.78),
    )
    if (k === 'star') star(c, a, b, 28, time * 2 + i, done)
    else if (!done) (k === 'storm' ? storm : shield)(c, a, b)
  }
  const f = fraction * fraction * (3 - 2 * fraction)
  const windy = prev.x !== state.x && state.land != null && state.land !== state.y
  const t = windy ? Math.min(1, fraction / 0.74) : fraction,
    k = t * t * (3 - 2 * t)
  const bx = x(mix(prev.x, state.x, t)),
    by =
      (windy && fraction > 0.74
        ? mix(y(state.land), y(state.y), (fraction - 0.74) / 0.26)
        : mix(y(prev.y), y(state.land ?? state.y), k)) -
      Math.sin(k * pi) * 12,
    tilt = Math.atan2((state.y - prev.y) * 45 * Math.sin(f * pi), 90)
  const tail = path
    .filter((r) => r.x < state.x)
    .map((p) => [x(p.x), y(p.y)])
    .concat([[bx, by]])
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (tail.length > 1) {
    line(c, tail, '#79f5dd45', 11)
    line(c, tail, '#7bedd6', 3.6, [7, 9])
  }
  for (let i = 0; i < 15; i++)
    dot(c, bx - 14 - i * 3.1, by + Math.sin(i * 0.9 + time) * 5, 3 - i * 0.13, '#defcea99')
  if (state.hits.includes('star') && fraction > 0.65)
    for (let k = 1; k <= 12; k++) {
      let a = (k * 2 * pi) / 12
      dot(c, bx + Math.cos(a) * 45, by + Math.sin(a) * 42, 2.5, '#ffe986')
    }
  crane(c, bx, by, tilt, time)
  hud(c, m, state, prev, fraction, at, false)
  return false
}
function hud(c, m, state, prev, fraction, at, ride) {
  if (m.room) {
    c.restore()
    return
  }
  rect(c, 28, 22, 354, 57, 23, '#061830a8')
  star(c, 61, 51, 17, 0)
  label(c, (fraction < 0.82 ? prev : state).score + ' 分', 87, 52, 26, '#ffe080')
  for (let i = 0; i < 2; i++)
    heart(c, 197 + i * 40, 51, i < (fraction < 0.82 ? prev : state).hearts ? '#ff8e82' : '#485678')
  if (m.id === 'B06') {
    c.save()
    c.translate(288, 51)
    c.scale(0.58, 0.58)
    shield(c, 0, 0)
    c.restore()
    label(c, '× ' + (fraction < 0.82 ? prev : state).shield, 311, 51, 22, '#99fae7')
  } else label(c, '格 ' + Math.round(at) + '/9', 277, 52, 22, '#b4deec')
  if (!ride) label(c, '終點', x(9), 40, 23, '#b5ffee', 'center', 670)
  if (state.end && fraction >= 0.96) {
    rect(c, 229, 528, 642, 78, 31, '#061c33eb')
    label(
      c,
      (state.end === '到達' ? '到達終點' : '失去動力') +
        '　  /　  接到 ' +
        state.stars +
        ' 顆星　·　' +
        state.score +
        ' 分',
      550,
      567,
      30,
      '#fff2c9',
      'center',
      670,
      585,
    )
  }
  c.restore()
}
