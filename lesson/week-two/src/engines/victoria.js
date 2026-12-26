// Geometry for a fictional harbour stage. metres are world units, not GIS data.
import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { v3, paint, rng, ink, glow } from './workshop.js'
import { grad, poly, rect, dot } from '../ui.js'
export const level = -0.47
const tau = Math.PI * 2
const pearl = '#ffe9b0',
  teal = '#68ecf6',
  pink = '#f4708e'
export function makeSky() {
  const rnd = rng(1300)
  const W = 2450,
    H = 646,
    scale = 1.38
  const sky = document.createElement('canvas')
  sky.width = W * scale
  sky.height = H * scale
  const c = sky.getContext('2d')
  c.scale(scale, scale)
  const g = c.createLinearGradient(0, 0, 0, 587)
  for (const [f, col] of [
    [0, '#010d29'],
    [0.19, '#072856'],
    [0.385, '#244c86'],
    [0.566, '#655b9e'],
    [0.725, '#f87f83'],
    [0.84, '#ffb058'],
    [1, '#294869'],
  ])
    g.addColorStop(f, col)
  rect(c, 0, 0, W, H, 0, g)
  for (let i = 0; i < 450; i++) {
    const x = rnd() * W,
      y = 100 + Math.sin(x * 0.005) * 80 + (rnd() + rnd() - 1) * 86
    glow(c, x, y, 15 + rnd() * 73, rnd() > 0.5 ? '#6285ff0d' : '#c285fe0c')
  }
  for (let i = 0; i < 2100; i++) {
    const x = rnd() * W,
      y = rnd() * 348,
      r = rnd()
    c.globalAlpha = (0.32 + rnd() * 0.68) * (1 - y / 396)
    dot(c, x, y, 0.32 + r * r * r * 1.41, rnd() > 0.5 ? '#f9fcff' : '#ffe3a9')
    if (r > 0.972) {
      glow(c, x, y, 10, '#73cbffaf')
      rect(c, x - 0.5, y - 5.5, 1, 11, 1, '#f7f9ff')
      rect(c, x - 4, y - 0.45, 8, 0.9, 1, '#f7f8ff')
    }
  }
  c.globalAlpha = 1
  const mx = 822,
    my = 145
  glow(c, mx, my, 264, '#efaca56c')
  glow(c, mx, my, 144, '#fbaf788b')
  glow(c, mx, my, 88, '#ffe8b7c3')
  c.save()
  c.beginPath()
  c.arc(mx, my, 52, 0, tau)
  c.clip()
  rect(c, mx - 55, my - 55, 110, 110, 0, grad(c, my - 50, my + 51, '#ffffeb', '#fff1ca', '#ffbf88'))
  for (let i = 0; i < 270; i++) {
    const x = mx + (rnd() - 0.5) * 106,
      y = my + (rnd() - 0.5) * 105
    const r = 0.1 + rnd() ** 5 * 11
    dot(c, x, y, r, '#dc836618')
    dot(c, x + r * 0.13, y + r * 0.13, r * 0.93, '#faffe714')
  }
  c.restore()
  // Clouds break up into split, rim-lit, horizontal wisps.
  for (let j = 0; j < 24; j++) {
    const x = rnd() * W,
      y = 169 + rnd() * 204
    for (let i = 0; i < 8; i++) {
      const k = x + 26 * i,
        z = y - rnd() * 8 - Math.sin(i * 0.4) * 10
      c.beginPath()
      c.ellipse(k, z, 32 + rnd() * 44, 1 + rnd() * 8, -0.064, 0, tau)
      c.fillStyle = i % 3 ? '#faa89017' : '#ffc58b24'
      c.fill()
    }
  }
  for (let i = 0; i < 4; i++) {
    const coords = [[0, H]]
    for (let x = 0; x < W + 10; x += 5) {
      let y =
        406 +
        i * 26 +
        Math.sin(x * 0.014 + i * 3) * 29 +
        Math.sin(x * 0.041 + i * 4) * 10 +
        Math.sin(x * 0.106) * 3 +
        rnd() * 5
      coords.push([x, y])
    }
    coords.push([W, H])
    poly(c, coords, ['#826089', '#504b81', '#353d69', '#22355d'][i])
  }
  // Return a moving skyline backdrop, never an external bitmap.
  return (ctx, turn, lean) => {
    const offset = Math.max(0, Math.min(1310, turn * 708 + lean * 16))
    ctx.drawImage(sky, offset * scale, 0, 1100 * scale, H * scale, 0, 0, 1100, H)
  }
}
function glass(pattern) {
  const random = rng(7811 + pattern * 311)
  const { tex } = paint(128, 392, (c, w, h) => {
    const color = ['#15274e', '#0e334a', '#202452', '#124967', '#361d4a', '#122d4c'][pattern % 6]
    rect(c, 0, 0, w, h, 0, grad(c, 0, h, '#344277', color, '#0a1438'))
    const cols = ['#a7f3f9', '#34badd', '#29798f', '#ffe692', '#ffc35a', '#ff8049', '#c1b2e4', '#848aca']
    for (let j = 0; j < 48; j++) {
      const row = pattern % 3 === 0 ? cols[j % 2] : null
      const chance = random() * 0.6 + 0.06
      c.fillStyle = '#0b1b4097'
      c.fillRect(0, j * 8, w, 1)
      for (let i = 0; i < 12; i++) {
        const x = i * 10.7 + 1,
          y = j * 8 + 1
        c.fillStyle = random() > chance ? '#34547a5e' : row || cols[Math.floor(random() * cols.length)]
        c.fillRect(x, y, 7.5, 5.55)
        c.fillStyle = '#10173190'
        c.fillRect(x + 4, y, 1, 6)
      }
    }
    for (let i = 0; i <= 12; i++) {
      c.fillStyle = '#27366b82'
      c.fillRect(i * 10.7, 0, 1.7, h)
    }
    c.fillStyle = '#01123333'
    c.fillRect(w * 0.5, 0, w * 0.5, h)
    if (pattern % 3 === 1)
      for (let x = 0; x < 126; x += 32) {
        c.fillStyle = '#6de9fba6'
        c.fillRect(x, 0, 1.7, h)
      }
  })
  return new T.MeshBasicMaterial({ map: tex })
}
function towers(s) {
  const { box, ball, tube, rod } = s,
    g = s.group()
  const rnd = rng(19970630)
  const materials = Array.from({ length: 12 }, (_, i) => glass(i))
  const led = [ink(teal), ink('#ffc276'), ink(pink), ink('#8f95ff'), ink(pearl)]
  const roof = ink('#151d41'),
    sides = ink('#0e1831')
  function office(x, z, a, b, c, style) {
    const h = level + b
    const mat = materials[style % materials.length]
    box(g, mat, x, level + b / 2, z, a, b, c)
    box(g, roof, x, h, z, a + 0.016, 0.069, c + 0.016)
    if (style % 2 < 1) box(g, roof, x + 0.04, h + 0.062, z, a * 0.62, 0.109, c * 0.54)
    if (style % 3 === 0) {
      box(g, led[style % 5], x, h - 0.09, z + c * 0.51, a, 0.027, 0.033)
      box(g, led[style % 5], x + a * 0.499, h - 0.09, z, 0.027, 0.027, c)
    }
    if (style % 4 < 2) {
      rod(g, roof, v3(x, h, z), v3(x, h + 0.28, z), 0.018)
      ball(g, led[2], x, h + 0.285, z, 0.026)
    }
  }
  // The civic waterfront wraps round the right of the finish line.
  for (let k = 0; k < 2; k++) {
    let x = -11
    while (x < 51) {
      const a = 0.39 + rnd() * 0.91,
        c = 0.57 + rnd() * 0.58,
        b = (0.51 + rnd() * 1.51) * (k ? 0.74 : 1.42)
      let z = -10 + k * 2.4 - rnd() * 0.92
      if (x > 14 && x < 29) z += (x - 14) * 0.223
      if (x >= 29) z += 4
      office(x, z, a, b, c, Math.floor(rnd() * 99))
      x += a + 0.048 + rnd() * 0.18
    }
  }
  // Continue around the distant bay so that the chase camera sees the opposite shore.
  for (let i = 0; i < 52; i++) {
    const a = 0.764 + rnd() * 1.131,
      z = -6 + i * 0.8,
      x = 35 + 0.956 * Math.sin(0.413 * i) + rnd()
    office(x, z, a, 2.32 + rnd() * 4, 1.207, Math.floor(rnd() * 92))
    if (i % 6 === 0) office(x + 6, z, 1.937, 6.58 + rnd() * 2.61, 2.28, 2 + i)
  }
  box(g, sides, 36, level + 0.19, 14, 5, 0.446, 40)
  box(g, led[1], 33.48, level + 0.2, 14, 0.072, 0.083, 40)
  for (let i = 0; i < 86; i++) {
    const x = -6 + i * 0.36
    const p = level + 0.16 + Math.cos(i * 0.4) * 0.039
    ball(g, led[i % 6 ? 1 : 0], x, p, -6.26, 0.034)
    if (i % 5 === 0) {
      tube(g, sides, x, p + 0.1, -6.26, 0.022, 0.26)
      ball(g, led[4], x, p + 0.25, -6.26, 0.041)
    }
  }
  box(g, sides, 7, level + 0.057, -6.54, 32, 0.2, 0.69)
  box(g, led[0], 6.5, level + 0.021, -6.189, 30, 0.013, 0.026)
  const m = materials[3]
  // Tapered stepped crown & layered office curtain wall.
  for (const x of [-0.69, 16.94]) {
    for (let j = 0; j < 5; j++) {
      const h = 3.05 + 0.265 * (2 - Math.abs(j - 2))
      box(g, m, x + (j - 2) * 0.136, level + h / 2, -7.368, 0.141, h, 0.87)
      box(g, led[0], x + (j - 2) * 0.136, level + h, -7.368, 0.134, 0.135, 0.88)
      box(g, led[0], x + (j - 2) * 0.136, level + h / 2, -6.92, 0.012, h, 0.012)
    }
  }
  // Folded triangular curtain wall, traced with white neon.
  const x = 9.438,
    z = -6.878,
    l = level
  const A = v3(x - 0.65, l, z + 0.285),
    B = v3(x + 0.45, l, z + 0.285),
    C = v3(x + 0.67, l, z - 0.53),
    D = v3(x - 0.5, l, z - 0.53)
  const a = A.clone().add(v3(0, 2.617, 0)),
    b = B.clone().add(v3(0, 1.543, 0)),
    d = D.clone().add(v3(0, 3.786, 0)),
    q = C.clone().add(v3(0, 2.631, 0))
  for (const [x0, x1, t0, t1, ii] of [
    [A, B, a, b, 0],
    [B, C, b, q, 1],
    [C, D, q, d, 2],
    [D, A, d, a, 3],
    [a, b, d, q, 4],
  ]) {
    const geom = new T.BufferGeometry().setFromPoints([x0, x1, t0, t0, x1, t1])
    const mat = ink(['#0a304f', '#1f5375', '#33244e', '#25376a', '#192344'][ii])
    mat.side = T.DoubleSide
    s.put(geom, mat, g, 0, 0, 0)
    for (const [a, b] of [
      [x0, x1],
      [x0, t0],
      [t0, t1],
      [x1, t1],
      [t0, x1],
    ])
      rod(g, led[0], a, b, 0.014)
  }
  rod(g, led[0], d, b, 0.017)
  for (let o of [0, 0.151]) {
    const t = d.clone().add(v3(o, 0.612, 0))
    rod(g, led[4], d.clone().add(v3(o, -0.286, 0)), t, 0.012)
    ball(g, led[2], t.x, t.y, t.z, 0.039)
  }
  const wheel = s.group(g, 3.336, level + 0.956, -6.08)
  const ring = ink('#ff745c')
  s.torus(wheel, ring, 0, 0, 0, 0.69, 0.018, 78)
  s.torus(wheel, led[1], 0, 0, 0, 0.617, 0.009, 78)
  for (let i = 0; i < 22; i++) {
    const v = v3(0.69 * Math.cos((tau * i) / 22), 0.69 * Math.sin((tau * i) / 22), 0)
    rod(wheel, led[2], v3(), v, 0.006)
    box(wheel, led[1], v.x, v.y, v.z, 0.064, 0.076, 0.064, 0.008)
  }
  for (let sign of [-1, 1]) rod(wheel, led[4], v3(), v3(sign * 0.32, -0.973, 0.01), 0.025)
  s.batch(g)
}

function lanternBoat(s) {
  const g = s.group()
  const { box, ball, rod } = s
  const hull = ink('#080f2a')
  box(g, hull, 0, 0.1, 0, 1.2, 0.215, 0.377, 0.092)
  box(g, ink('#472144'), -0.18, 0.231, 0, 0.641, 0.155, 0.322)
  for (let i = -4; i <= 4; i++) ball(g, ink(pearl), i * 0.134, 0.207, 0.178, 0.021)
  for (let i = 0; i < 3; i++) {
    const x = i * 0.37 - 0.436,
      h = i === 1 ? 0.991 : i ? 0.86 : 0.68
    rod(g, hull, v3(x, 0.22, 0), v3(x, h + 0.25, 0), 0.016)
    for (let j = 0; j < 6; j++) {
      const y = 0.283 + (h * j) / 6,
        u = x - 0.075,
        w = 0.351 - j * 0.024
      const corners = [
        v3(u, y, 0.023),
        v3(u + w, y - 0.028, -0.025),
        v3(u + w - 0.036, y + h / 6 - 0.026, -0.023),
        v3(u - 0.013, y + h / 6, 0.019),
      ]
      const mat = ink(['#ff6335', '#ff4725', '#d62224', '#f72223', '#dd182c', '#b10722'][j])
      mat.side = T.DoubleSide
      const f = s.put(
        new T.BufferGeometry().setFromPoints([
          corners[0],
          corners[1],
          corners[2],
          corners[2],
          corners[3],
          corners[0],
        ]),
        mat,
        g,
        0,
        0,
        0,
      )
      rod(g, hull, corners[0], corners[1], 0.009)
    }
  }
  s.batch(g)
  return g
}
export function makeHarbour(s) {
  towers(s)
  const boat = lanternBoat(s),
    matte = new T.PlaneGeometry(90, 58)
  // A low-resolution planar mirror of the actual city, with anisotropic waves.
  const water = new Reflector(matte, {
    textureWidth: 660,
    textureHeight: 388,
    multisample: 0,
    clipBias: 0.002,
  })
  if (
    !s.renderer.extensions.has('EXT_color_buffer_float') &&
    !s.renderer.extensions.has('EXT_color_buffer_half_float')
  ) {
    water.getRenderTarget().texture.type = T.UnsignedByteType
  }
  water.rotation.x = -Math.PI / 2
  water.position.set(14, level, 3.9)
  s.scene.add(water)
  const mat = water.material
  mat.uniforms.phase = { value: 0 }
  mat.fragmentShader = mat.fragmentShader
    .replace(
      'uniform vec3 color;',
      `uniform vec3 color;
 uniform float phase;
 float streak(vec2 p){
    p = fract(p * vec2(.1031,.1030));
    p += dot(p, p.yx+33.33);
    return fract((p.x+p.y)*p.y);
 }`,
    )
    .replace(
      /vec4 base = texture2DProj[^}]+?(?=#include <tonemapping_fragment>)/,
      `
   vec2 uv = vUv.xy/vUv.w;
   float u = uv.x;
   float y = uv.y;
   float wobble = streak(floor(vec2(u*42.+sin(y*239.+phase*.5),y*700.+phase)));
   float radiance=streak(floor(vec2(u*89.+phase*.83,y*330.)));
   vec2 wave=vec2((wobble-.5)*.016,(radiance-.5)*.016 + sin(y*1080.+phase*1.3)*.004);
   vec3 mirrored=texture2D(tDiffuse,uv+wave).rgb;
   gl_FragColor=vec4(vec3(.005,.018,.053)+mirrored*(.3+wobble*.54)+vec3(.044,.149,.258)*pow(radiance,7.)*.55,1.);
   `,
    )
  return (x, time) => {
    boat.position.set(6.95 - 0.172 * x, level - 0.013 + 0.017 * Math.sin(3.6 * time), -3.19)
    boat.rotation.z = 0.029 * Math.sin(3.81 * time)
    mat.uniforms.phase.value = time
  }
}
