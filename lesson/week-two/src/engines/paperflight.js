import * as T from 'three'
import { v3, studio, ink, glow, atScreen } from './workshop.js'
import { makeHarbour, makeSky } from './victoria.js'
import { line, rect, clamp, prepare, label, dot, mix } from '../ui.js'
const W = 1100,
  H = 646,
  pi = Math.PI,
  D = 10.45
const point = (x, y) => v3(1.02 + x * 0.99, 5.18 - y * 0.7, 0)
function faces(s, root) {
  return (col, ...points) => {
    const a = []
    for (let i = 2; i < points.length; i++) a.push(...points[0], ...points[i - 1], ...points[i])
    const f = new T.BufferGeometry()
    f.setAttribute('position', new T.Float32BufferAttribute(a, 3))
    f.computeVertexNormals()
    const m = ink(col)
    m.side = T.DoubleSide
    return s.put(f, m, root, 0, 0, 0)
  }
}
function paperBird(s) {
  const g = s.group(),
    f = faces(s, g)
  const keel = [-0.032, -0.148, 0],
    tail = [-0.602, 0.229, 0],
    bow = [0.187, 0.042, 0],
    mid = [-0.236, 0.053, 0],
    crown = [0.396, 0.326, 0],
    beak = [0.618, 0.156, 0.022],
    tip = [0.433, 0.199, 0]
  const wings = []
  for (let a of [-1, 1]) {
    const side = [0.039, -0.077, a * 0.136],
      ridge = [-0.126, 0.015, a * 0.08],
      head = [0.375, 0.24, 0.05 * a]
    f('#f78d48', keel, mid, side)
    f('#ffc663', bow, side, keel)
    f('#fff6d5', mid, bow, side)
    f('#ca5243', tail, keel, ridge)
    f('#ffe7b9', tail, ridge, mid)
    f('#fff8de', tail, [-0.41, 0.173, a * 0.014], ridge)
    f('#fff2d7', bow, head, side)
    f('#b7ecea', bow, crown, head)
    f('#fffefa', head, crown, tip)
    f('#ff8e44', crown, tip, beak)
    f('#ffc159', head, tip, beak)
    s.ball(g, ink('#193d4b'), 0.406, 0.249, 0.039 * a, 0.011, 1, 1, 6)
    const arm = s.group(g, -0.019, -0.021, a * 0.044),
      fan = faces(s, arm)
    const base = [0.18, 0.03, 0.022 * a],
      back = [-0.215, 0.024, 0],
      pivot = [-0.049, 0.082, 0.269 * a]
    const wingtip = [-0.448, 0.167, 0.828 * a],
      corner = [-0.019, 0.016, 0.427 * a],
      rear = [-0.267, 0.041, 0.396 * a]
    fan(a > 0 ? '#fffef2' : '#ffba5b', base, pivot, wingtip)
    fan(a > 0 ? '#b9ebe6' : '#f47a39', base, wingtip, corner)
    fan(a > 0 ? '#74c1cf' : '#f9a15e', back, pivot, wingtip)
    fan(a > 0 ? '#16819e' : '#cc4739', back, rear, wingtip)
    fan('#ffe8aa', base, back, pivot)
    fan('#f9c584', base, [0.041, 0.041, 0.312 * a], wingtip)
    fan('#76f0dc', wingtip, [-0.366, 0.126, 0.645 * a], rear)
    wings.push([a, arm])
  }
  return {
    g,
    pose(t, tilt, ride) {
      const phase = 2 * pi * t * 2.24
      for (const [a, o] of wings) {
        o.rotation.x = -a * (0.435 + 0.655 * Math.cos(phase) + a * 0.169)
        o.rotation.z = Math.sin(phase) * 0.071
      }
      g.rotation.set(
        ride ? 0.081 * Math.sin(phase) : -0.294,
        ride ? -0.07 : -0.31,
        tilt + 0.073 * Math.sin(phase * 0.5),
      )
    },
  }
}
function coin(s) {
  const g = s.group(),
    facet = faces(s, g)
  const pal = [
    '#fff9a4',
    '#ffb51b',
    '#ffec73',
    '#ffbe23',
    '#ffe65e',
    '#ff9e0a',
    '#ffdd35',
    '#fff9a1',
    '#ffffd8',
    '#ffb625',
  ]
  for (let j = 0; j < 10; j++) {
    const edge = (i) => {
      let a = pi / 2 + (i * pi) / 5,
        r = i % 2 ? 0.152 : 0.317
      return [r * Math.cos(a), r * Math.sin(a), 0]
    }
    const a = edge(j),
      b = edge(j + 1)
    for (const side of [-1, 1]) facet(pal[(j + (side > 0 ? 0 : 1)) % 10], a, b, [0, 0, 0.112 * side])
    s.rod(g, ink('#fff7c0'), v3(...a), v3(...b), 0.009, 5)
  }
  return g
}
function cloud(s) {
  const g = s.group(),
    facet = faces(s, g)
  const cloud = s.material('#8b93bf', { roughness: 0.94, emissive: 0x190c40 })
  for (const [x, y, z, r] of [
    [-0.178, 0.046, 0, 0.154],
    [0.149, 0.056, 0, 0.187],
    [-0.045, 0.146, 0, 0.205],
    [0, 0.023, 0.043, 0.179],
  ])
    s.ball(g, cloud, x, y, z, r, 0.83, 0.86)
  const a = [0.051, 0.102, 0.172],
    b = [-0.184, -0.182, 0.161],
    c = [-0.011, -0.154, 0.199],
    d = [-0.133, -0.349, 0.128],
    e = [0.147, -0.072, 0.184],
    f = [0.008, -0.073, 0.184]
  facet('#fff585', a, b, c)
  facet('#ffae15', a, c, f)
  facet('#ffe066', c, d, e)
  facet('#fff799', c, e, f)
  return g
}
function shield(s) {
  const g = s.group(),
    f = faces(s, g)
  const p = [
    [-0.264, 0.218, 0],
    [0, 0.321, 0],
    [0.264, 0.218, 0],
    [0.244, -0.051, 0],
    [0, -0.32, 0],
    [-0.244, -0.051, 0],
  ]
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length]
    f(i % 2 ? '#15a8ba' : '#50e4e0', a, b, [0, 0, 0.128])
    s.rod(g, ink('#91fff8'), v3(...a), v3(...b), 0.022)
  }
  for (const k of [-1, 1])
    s.box(g, ink('#ffffff'), k * 0.051, 0.009, -k * 0.002 + 0.15, 0.172, 0.055, 0.029, 0.01).rotation.z =
      k > 0 ? 0.892 : -0.61
  return g
}
function portal(s) {
  const g = s.group(),
    metal = ink('#42edcd'),
    rim = ink('#d4fff5')
  const orbit = (v, h, t) => v3(0.331 * Math.sin(t) * h, v * Math.cos(t), 0.988 * Math.sin(t) * h)
  for (const [k, r] of [
    [1, 0.026],
    [1.034, 0.009],
  ]) {
    for (let i = 0; i < 84; i++) {
      const a = orbit(1.813 * k, 1 * k, (i * pi) / 42),
        b = orbit(1.813 * k, k, ((i + 1) * pi) / 42)
      s.rod(g, k === 1 ? metal : rim, a, b, r, 6)
      if (i % 4 === 0 && k === 1) s.ball(g, rim, a.x, a.y, a.z, 0.042, 1, 1, 6)
    }
  }
  g.position.copy(point(9, 2))
  s.batch(g)
  return { g, metal }
}
function wind(s) {
  const g = s.group()
  for (const x of [3, 6, 9]) {
    const col = ink('#7af8e1')
    for (let j = 0; j < 3; j++) {
      const p = point(x, 2).add(v3(0, 0.37 - j * 0.53, -0.184))
      for (let a of [-1, 1]) s.rod(g, col, p, p.clone().add(v3(0.127 * a, -0.124, 0)), 0.023)
    }
  }
  s.batch(g)
  return g
}

export function flyStage(repaint) {
  const scale = matchMedia('(max-width:620px)').matches ? 1.045 : 1.448
  const s = studio(Math.round(W * scale), Math.round(H * scale), { repaint })
  if (!s) return null
  s.lights(0x91d9ff, 0xdba8d7, 1.7, 1.39)
  const sky = makeSky(),
    port = makeHarbour(s),
    bird = paperBird(s),
    gate = portal(s),
    breeze = wind(s)
  const camera = new T.PerspectiveCamera((2 * Math.atan(3.23 / D) * 180) / pi, W / H, 0.1, 110)
  const pick = { star: coin, storm: cloud, shield }
  const pool = { star: [], storm: [], shield: [] }
  const get = (k, i) => pool[k][i] ?? (pool[k][i] = pick[k](s))
  const dots = []
  for (let j = 0; j < 5; j++) for (let i = 0; i < 10; i++) dots.push(point(i, j))
  const project = (p) => atScreen(p, camera, W, H)
  function draw(canvas, m, state, prev, f, path, time, trace, ride, detail = false) {
    const c = prepare(canvas, W, H, scale)
    const t = f * f * (3 - 2 * f),
      at = mix(prev.x, state.x, f),
      lift = state.y !== state.land && state.land != null
    const land = state.land ?? state.y
    // B04 first enters the contact cell. Only *after* scoring does the
    // wind move it up. Never interpolate straight to the post-wind cell.
    const u = lift && prev.x !== state.x ? Math.min(f / 0.74, 1) : f
    const h =
      lift && prev.x !== state.x
        ? f <= 0.74
          ? mix(prev.y, land, u * u * (3 - 2 * u))
          : mix(land, state.y, (f - 0.74) / 0.26)
        : mix(prev.y, state.y, t)
    const p = point(lift && prev.x !== state.x ? mix(prev.x, state.x, u) : at, h)
    p.y += Math.sin(pi * u) * 0.091
    if (m.film && m.film.t > 6.875) {
      const u = (m.film.t - 6.875) / 1.125
      p.x += u * 1.96
      p.y += u * u * 1.22
      p.z -= u * u * 0.61
    }
    bird.g.position.copy(p)
    bird.pose(time, -Math.atan2((state.y - prev.y) * 0.6 * Math.sin(pi * f), 1), ride || detail)
    const angle = 0.053 * Math.sin((pi * at) / 9)
    if (m.film) {
      // Four views of the actual folded mesh. Position follows its continuous
      // path, while the camera cuts at the same times as the musical phrases.
      const t = m.film.t,
        eye = m.film.eye
      if (eye === 0) {
        camera.position.set(4.75 + 0.27 * t, 3.18 + 0.16 * t, 10.85 - 0.8 * t)
        camera.lookAt(4.9 + 0.35 * t, 3.42, 0)
        camera.fov = 35
      } else if (eye === 1) {
        camera.position
          .copy(p)
          .add(v3(-3.42 + 0.35 * Math.cos(t * 1.5), 0.84 + 0.3 * Math.sin(t * 1.94), 2.49))
        camera.lookAt(p.clone().add(v3(1.73, -0.12, 0)))
        camera.fov = 49
      } else if (eye === 2) {
        camera.position
          .copy(p)
          .add(
            v3(
              0.65 + 1.45 * Math.cos((t - 4.2) * 1.1),
              0.22 * Math.cos(2.2 * t),
              3.28 + 0.33 * Math.cos(2 * t),
            ),
          )
        camera.lookAt(p.clone().add(v3(0.24, -0.06, 0)))
        camera.fov = 37.5
      } else {
        camera.position.set(5.4 + 0.82 * (t - 6), 4.25 - 0.32 * (t - 6), 4.42 - 0.41 * (t - 6))
        camera.lookAt(v3(9.45 + 0.62 * (t - 6), 3.74 + 0.22 * (p.y - 3.74), 0))
        camera.fov = 45.5
      }
    } else if (detail) {
      // Keep the contact cell fixed as each instruction runs. The camera can
      // still see the arriving bird, the gate and the subsequent gust.
      const anchor = point(state.x - 0.38, land - 0.055)
      camera.position.copy(anchor).add(v3(-1.75 + 0.28 * Math.sin(pi * f), 0.75, 2.94))
      camera.lookAt(anchor)
      camera.fov = 37
    } else if (ride) {
      camera.position.copy(p).add(v3(-3.16, 0.628, 2.34))
      camera.lookAt(p.clone().add(v3(1.96, -0.017, 0)))
      camera.fov = 47
    } else {
      camera.position.set(5.5, 3.23, D)
      camera.lookAt(5.5, 3.23, 0)
      camera.fov = (2 * Math.atan(3.23 / D) * 180) / pi
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    sky(c, ride ? 1 : 0, angle)
    port(at, time)
    gate.metal.color.set(state.end === '到達' && f > 0.936 ? '#fff584' : '#39f5d2')
    breeze.visible = m.id === 'B04'
    const items = [],
      next = { star: 0, storm: 0, shield: 0 }
    for (const a of Object.values(pool)) for (const mesh of a) mesh.visible = false
    for (const [i, j, k] of m.items) {
      const pair = m.items.some(([x, y, t]) => x === i && y === j && k !== t)
      const center = point(i, j)
      if (pair) center.x += k === 'shield' ? -0.217 : 0.188
      const done = path.some(
        (r) => r.x === i && r.land === j && r.x <= state.x && (r.x < state.x || f >= (lift ? 0.73 : 0.86)),
      )
      items.push({ k, center, done })
      if (!done) {
        const mesh = get(k, next[k]++)
        mesh.visible = true
        mesh.position.copy(center)
        mesh.rotation.y =
          (m.film
            ? Math.atan2(camera.position.x - center.x, camera.position.z - center.z)
            : ride
              ? -0.91
              : 0) +
          (k === 'star' ? 0.43 : 0.152) * Math.sin(time * 2 + i * 0.63)
        mesh.rotation.z = k === 'star' ? 0.095 * Math.cos(i * 27 + time * 1.37) : 0
        mesh.scale.setScalar(pair ? 0.81 : 1)
      }
    }
    if (!s.frame(camera, c, W, H)) return
    if (!ride && !detail && !m.film) {
      for (const p of dots) {
        const [x, y] = project(p)
        dot(c, x, y, 3, '#dceeff81')
      }
      for (let i = 0; i < 10; i++) {
        const [x] = project(point(i, 2))
        if (trace || Math.abs(at - i) < 0.57)
          line(
            c,
            [
              [x, 97],
              [x, 442],
            ],
            '#c7e5f438',
            1.7,
            [5, 8],
          )
        const on = Math.round(at) === i
        dot(c, x, 473, on ? 20 : 17, on ? '#96ffde' : '#0b1838d6')
        label(c, i, x, 474, 20, on ? '#082748' : '#cdf9fc', 'center', 740)
      }
    }
    for (const { k, center, done } of items) {
      const [x, y, z] = project(center)
      if (z > 1 || z < 0) continue
      if (!done) {
        const r = clamp(D / center.distanceTo(camera.position), 0.48, 2)
        c.save()
        c.globalCompositeOperation = 'screen'
        glow(
          c,
          x,
          y,
          (k === 'star' ? 70 : 48) * r,
          k === 'star' ? '#ff941aad' : k === 'shield' ? '#39fdec70' : '#7c62ed80',
        )
        c.restore()
      } else if (k === 'star' && !ride) {
        c.save()
        c.strokeStyle = '#fff3bc7e'
        c.lineWidth = 2.1
        c.beginPath()
        for (let i = 0; i < 10; i++) {
          let a = (0.2 * i - 0.5) * pi,
            r = i % 2 ? 10 : 21
          c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a))
        }
        c.closePath()
        c.stroke()
        c.restore()
      }
    }
    const trail = []
    for (const r of path) {
      if (r.x >= state.x) break
      if (r.land != null && r.land !== r.y) trail.push(point(r.x, r.land))
      trail.push(point(r.x, r.y))
    }
    if (lift && f > 0.74) trail.push(point(state.x, land))
    const tail = trail
      .concat(p)
      .map(project)
      .filter((q) => q[2] < 1 && q[2] > 0 && q[0] > -W)
    const [bx, by] = project(p)
    if (tail.length > 1) {
      const end = tail.at(-1),
        prev = tail.at(-2),
        len = Math.max(1, Math.hypot(end[0] - prev[0], end[1] - prev[1]))
      if (len > 42) tail[tail.length - 1] = [mix(end[0], prev[0], 42 / len), mix(end[1], prev[1], 42 / len)]
      else tail.pop()
      if (tail.length > 1) {
        line(c, tail, '#a4ffdf44', 12)
        line(c, tail, '#9cfed7', 3.2, [7, 8])
      }
    }
    c.save()
    c.globalCompositeOperation = 'screen'
    for (let k = 0; k < 15; k++) {
      const x = bx - (ride ? 41 : 25) - k * 4.3,
        y = by + 6 + Math.sin(time * 8.2 + k) * k * 0.73
      dot(c, x, y, 3.35 - k * 0.17, '#fdfcd6ba')
    }
    glow(c, bx, by, ride || detail ? 158 : 90, '#65ebfe70')
    if (m.film && m.film.t > 6.76) {
      const dt = m.film.t - 6.76
      c.save()
      c.globalAlpha = Math.max(0, 1 - dt * 0.66)
      for (let i = 0; i < 58; i++) {
        const angle = i * 2.399,
          rad = (140 + ((i * 13) % 40) * 9) * Math.pow(dt, 0.84)
        const [x, y] = project(point(9, 2))
        const dx = x + Math.cos(angle) * rad,
          dy = y + Math.sin(angle) * rad + 62 * dt * dt
        glow(c, dx, dy, 11 + (i % 3) * 3, '#ffca538f')
        dot(c, dx, dy, 1.5 + (i % 3), ['#fff3bb', '#97fffb', '#ffffdf'][i % 3])
      }
      c.restore()
    }
    if (state.hits.includes('star') && f > 0.73 && !(m.film && m.film.t > 6.96)) {
      let pulse = (detail ? 2.7 : 1) * (35 + 38 * (f - 0.73) * 3.72)
      for (let j = 0; j < 18; j++) {
        const a = (j * pi) / 9,
          t = pulse * (1 + 0.22 * Math.cos(41 * j))
        dot(c, bx + t * Math.cos(a), by + t * Math.sin(a), 1.5 + (j % 3), '#fff297')
      }
    }
    if (!ride)
      for (let j = 0; j < 22; j++) {
        const [x, y] = project(
          gate.g.position
            .clone()
            .add(
              v3(
                0.331 * Math.sin((j * pi) / 11),
                1.804 * Math.cos((j * pi) / 11),
                0.988 * Math.sin((j * pi) / 11),
              ),
            ),
        )
        glow(c, x, y, 27, '#4bffe482')
      }
    c.restore()
    const [gx, gy] = project(point(9, 2))
    if (!m.film && ride && gx < 1050 && gx > 68 && gy > 64 && gy < 625) {
      rect(c, gx - 42, 25, 84, 47, 22, '#093853b3')
      label(c, '終點', gx, 49, 24, '#c8ffe5', 'center', 730)
    }
    return c
  }
  return draw
}
