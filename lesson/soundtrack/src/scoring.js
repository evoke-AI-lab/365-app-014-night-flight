// Event times are absolute seconds from picture start. The expression line is
// a proportion of the film so an edit stretches its arc without moving cues.
export const pads = [
  ['電車鈴', 'TramFront', 1.95, '#ffbc56'],
  ['渡輪笛', 'Ship', 2.66, '#78e1d5'],
  ['雨聲', 'CloudRain', 2.83, '#81baff'],
  ['籃球', 'CircleDot', 1.23, '#ff9164'],
  ['腳步', 'Footprints', 1.42, '#a9e3ad'],
  ['星光', 'Sparkles', 2.36, '#d3a8ff'],
]
export const pitches = [
  ['C4', 60],
  ['D4', 62],
  ['E4', 64],
  ['G4', 67],
  ['A4', 69],
  ['C5', 72],
]
for (const [n, [name]] of pitches.entries())
  pads.push([name, 'Piano', 1.34, ['#ffb461', '#f1db70', '#a4e0b6', '#7ddce5', '#8caefa', '#d7abff'][n]])
for (const [n, [name]] of pitches.entries()) pads.push([name, 'Bell', 2.44, pads[6 + n][3]])
export const bankNames = ['香港聲音', '木琴', '鐘琴']
export const cueName = (key) => (key < 6 ? pads[key][0] : bankNames[Math.floor(key / 6)] + ' ' + pads[key][0])
export const maxHits = 96
export const steps = 33
export const freshTake = (gain = 65) => ({ gain, line: Array(steps).fill(100), hits: [] })
export function freshScore() {
  return { version: 1, active: 0, takes: [freshTake(), freshTake()] }
}
export function sampleTake(i, duration) {
  const rows = [
    [
      [0.033, 2],
      [0.335, 1],
      [0.66, 0],
      [0.884, 5],
    ],
    [
      [0.028, 0],
      [0.204, 4],
      [0.463, 2],
      [0.76, 1],
    ],
    [
      [0.03, 4],
      [0.156, 3],
      [0.328, 3],
      [0.497, 3],
      [0.65, 3],
      [0.74, 5],
    ],
    [
      [0.07, 4],
      [0.291, 4],
      [0.482, 2],
      [0.69, 13],
      [0.8, 12],
    ],
    [
      [0.014, 12],
      [0.23, 14],
      [0.38, 16],
      [0.59, 17],
      [0.801, 5],
    ],
    [
      [0.065, 1],
      [0.25, 6],
      [0.36, 6],
      [0.46, 9],
      [0.551, 10],
      [0.69, 11],
      [0.9, 5],
    ],
    [
      [0.05, 12],
      [0.193, 13],
      [0.32, 14],
      [0.446, 15],
      [0.572, 16],
      [0.697, 17],
      [0.82, 5],
    ],
    [
      [0.02, 2],
      [0.32, 4],
      [0.57, 4],
      [0.734, 1],
    ],
  ]
  const u = freshTake(52)
  u.hits = rows[i % 8].map(([t, k]) => ({ at: Math.round(t * duration * 100) / 100, k, g: 90 }))
  u.line = u.line.map((_, j) => Math.round(36 + 64 * Math.sin((Math.PI * j) / 32)))
  return u
}
const integer = (v, a, b) => Number.isInteger(v) && v >= a && v <= b
const isCue = (h) =>
  h &&
  Number.isFinite(h.at) &&
  h.at >= 0 &&
  h.at < 30 &&
  Math.round(h.at * 100) / 100 === h.at &&
  integer(h.k, 0, 17) &&
  integer(h.g, 1, 100)
export function validScore(s) {
  return !!(
    s &&
    s.version === 1 &&
    integer(s.active, 0, 1) &&
    Array.isArray(s.takes) &&
    s.takes.length === 2 &&
    s.takes.every(
      (t) =>
        t &&
        integer(t.gain, 0, 100) &&
        Array.isArray(t.line) &&
        t.line.length === steps &&
        t.line.every((v) => integer(v, 0, 100)) &&
        Array.isArray(t.hits) &&
        t.hits.length <= maxHits &&
        t.hits.every(isCue),
    )
  )
}
export function paintCurve(line, x0, y0, x1, y1) {
  const fix = (a, n = 100) => Math.max(0, Math.min(n, Math.round(a)))
  const a = fix(x0, line.length - 1),
    b = fix(x1, line.length - 1)
  for (let j = Math.min(a, b); j <= Math.max(a, b); j++)
    line[j] = fix(a === b ? y1 : y0 + ((j - a) * (y1 - y0)) / (b - a))
  return line
}
export function levelAt(line, t) {
  const x = Math.min(1, Math.max(0, t)) * (line.length - 1)
  const a = Math.floor(x),
    b = Math.min(a + 1, line.length - 1)
  return (line[a] + (line[b] - line[a]) * (x - a)) / 100
}
export function snap(at, pulses, duration) {
  const n = pulses
    .filter((t) => t >= 0 && t < duration)
    .sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0]
  const clamp = (x) => Math.min(duration - 0.01, Math.max(0, Math.round(x * 100) / 100))
  return clamp(n != null && Math.abs(n - at) <= 0.22 ? n : at)
}
// Acoustic sketches, synthesised per rate, never derived from recordings.
const tones = new Map()
export function voice(k, rate = 48000) {
  const key = k + '-' + rate
  if (tones.has(key)) return tones.get(key)
  if (!integer(k, 0, 17) || !integer(rate, 8000, 192000)) throw Error('音色或取樣率超出範圍。')
  const seconds = pads[k][2],
    n = Math.round(seconds * rate),
    l = new Float32Array(n),
    r = new Float32Array(n)
  let seed = 7941 + 37 * k
  const noise = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }
  const sin = (a) => Math.sin(2 * Math.PI * a)
  function part(start, span, pan, fn) {
    const a = Math.round(start * rate),
      b = Math.min(n, a + Math.round(span * rate))
    const left = Math.sqrt(1 - pan),
      right = Math.sqrt(1 + pan)
    for (let j = a; j < b; j++) {
      const t = (j - a) / rate,
        y = fn(t) * Math.min(1, t / 0.0016, (b - j - 1) / rate / 0.042)
      l[j] += y * left
      r[j] += y * right
    }
  }
  function bell(a, f, pan, strength, span = 1.68) {
    const partials = [
      [1, 0.6, 2.7],
      [1.008, 0.23, 2.2],
      [2.065, 0.3, 3.4],
      [2.81, 0.21, 5.1],
      [4.36, 0.12, 8.4],
      [5.43, 0.08, 14],
      [7.03, 0.03, 19],
    ]
    part(
      a,
      span,
      pan,
      (t) =>
        strength * partials.reduce((z, [m, g, d]) => z + g * sin(t * f * m) * Math.exp(-d * t), 0) +
        noise() * 0.04 * Math.exp(-240 * t),
    )
  }
  if (k === 0) {
    bell(0, 862, -0.16, 0.66)
    bell(0.255, 859, 0.2, 0.64)
  }
  if (k === 1) {
    for (const [f, pan, amp] of [
      [146.83, -0.18, 0.21],
      [184.99, 0.17, 0.165],
      [219.94, 0.05, 0.106],
      [73.42, -0.055, 0.124],
    ]) {
      let phase = 0
      part(0.04 * noise() + 0.05, 2.53, pan, (t) => {
        phase += (f * (1 - 0.034 * Math.exp(-18 * t) + 0.0027 * sin(t * 4.5) + noise() * 0.002)) / rate
        const v =
          (0.64 + 0.36 * sin(0.08 + t * 0.22)) *
          Math.min(1, t / 0.17) *
          Math.min(1, Math.max(0, (2.4 - t) / 0.46))
        return (
          amp *
          v *
          (sin(phase) +
            0.44 * sin(phase * 2.001) +
            0.34 * sin(3 * phase) +
            0.2 * sin(4 * phase) +
            0.09 * sin(7 * phase))
        )
      })
    }
  }
  if (k === 2) {
    for (const pan of [-0.89, 0.89]) {
      let lo = 0,
        mid = 0
      part(0, seconds, pan, (t) => {
        const x = noise()
        lo += 0.038 * (x - lo)
        mid += 0.46 * (x - mid)
        return (
          (0.075 * (mid - lo) + 0.11 * lo + 0.016 * x) *
          Math.min(1, t / 0.22, (seconds - t) / 0.43) *
          (0.92 + 0.08 * sin(1.14 * t))
        )
      })
    }
    for (let j = 0; j < 200; j++) {
      const f = 480 + 3200 * ((noise() + 1) / 2) ** 2
      part(
        0.01 + (noise() + 1) * 1.28,
        0.121,
        noise() * 0.89,
        (t) => 0.041 * (sin(f * (t + 5 * t * t)) + noise() * 0.7) * Math.exp(-96 * t),
      )
    }
  }
  if (k === 3) {
    for (const [start, a] of [
      [0, 1],
      [0.468, 0.71],
      [0.821, 0.48],
      [1.085, 0.25],
    ]) {
      part(
        start,
        0.29,
        0.38 - a * 0.68,
        (t) =>
          a *
          (0.58 * sin(86 * t + 1.3 * (1 - Math.exp(-65 * t))) * Math.exp(-23 * t) +
            0.27 * sin(167 * t) * Math.exp(-14 * t) +
            0.17 * sin(424 * t) * Math.exp(-41 * t) +
            0.3 * noise() * Math.exp(-152 * t)),
      )
    }
  }
  if (k === 4) {
    for (const [start, pan, a] of [
      [0, -0.34, 1],
      [0.351, 0.34, 0.8],
      [0.681, -0.28, 0.95],
      [1.031, 0.28, 0.76],
    ]) {
      let m = 0
      part(start, 0.27, pan, (t) => {
        const x = noise()
        m += 0.135 * (x - m)
        return (
          a *
          (0.22 * sin(99 * t + 0.42 * (1 - Math.exp(-85 * t))) * Math.exp(-34 * t) +
            0.68 * m * Math.exp(-20 * t) +
            0.08 * x * Math.exp(-47 * t))
        )
      })
      part(start + 0.076, 0.175, pan, (t) => 0.037 * (noise() + 0.4 * sin(179 * t)) * Math.exp(-20 * t))
    }
  }
  if (k === 5)
    [72, 76, 79, 84, 88, 91].forEach((m, j) =>
      bell(j * 0.117, 440 * 2 ** ((m - 69) / 12), -0.57 + 0.218 * j, 0.24, 1.66),
    )
  if (k >= 6) {
    const f = 440 * 2 ** ((pitches[k % 6][1] - 69) / 12),
      pan = ((k % 6) - 2.5) * 0.09
    if (k >= 12) {
      bell(0, f, pan, 0.59, 2.41)
      part(0.04, 2.38, -pan, (t) => 0.085 * sin(1.001 * f * t) * Math.min(1, t / 0.12) * Math.exp(-1.47 * t))
    } else
      part(
        0,
        1.3,
        pan,
        (t) =>
          0.53 * sin(f * t) * Math.exp(-4.72 * t) +
          0.26 * sin(3.993 * f * t) * Math.exp(-17 * t) +
          0.12 * sin(9.35 * f * t) * Math.exp(-32 * t) +
          0.065 * noise() * Math.exp(-151 * t),
      )
  }
  let high = 0
  for (let j = 0; j < n; j++) high = Math.max(high, Math.abs(l[j]), Math.abs(r[j]))
  const peak = [0.46, 0.395, 0.23, 0.66, 0.45, 0.44][k] || 0.57
  for (let j = 0; j < n; j++) {
    l[j] *= peak / high
    r[j] *= peak / high
  }
  const val = { rate, l, r, seconds }
  if (tones.size >= 24) tones.delete(tones.keys().next().value)
  tones.set(key, val)
  return val
}
export function mixTake(l, r, rate, take) {
  const n = l.length,
    sec = n / rate
  for (let j = 0; j < n; j++) {
    const a = levelAt(take.line, j / (n - 1)) * take.gain * 0.01
    l[j] *= a
    r[j] *= a
  }
  for (const hit of take.hits) {
    if (hit.at >= sec) continue
    const raw = voice(hit.k, rate),
      start = Math.round(hit.at * rate),
      gain = hit.g / 100
    for (let j = 0; j < Math.min(raw.l.length, n - start); j++) {
      l[j + start] += raw.l[j] * gain
      r[j + start] += raw.r[j] * gain
    }
  }
  const peak = (x) =>
    Math.abs(x) < 0.78 ? x : Math.sign(x) * (0.78 + 0.195 * Math.tanh((Math.abs(x) - 0.78) / 0.195))
  for (let j = 0; j < n; j++) {
    const fade = Math.min(1, (n - 1 - j) / rate / 0.039)
    l[j] = peak(l[j]) * fade
    r[j] = peak(r[j]) * fade
  }
}

// The second classroom performance is a regular editable take. The
// accompanying browser test recreates it through the visible cue editor.
export function secondPierTake() {
  const take = freshTake(42),
    levels = [95, 66, 0, 66, 95]
  for (let i = 0; i < 4; i++) paintCurve(take.line, i * 8, levels[i], (i + 1) * 8, levels[i + 1])
  take.hits = [
    [0.5, 4, 63],
    [2.75, 12, 72],
    [3.75, 14, 64],
    [4.25, 15, 69],
    [4.75, 16, 59],
    [5.75, 17, 84],
    [7.15, 5, 74],
    [9.18, 0, 51],
    [10.25, 9, 53],
    [10.75, 7, 56],
    [11.25, 6, 60],
  ].map(([at, k, g]) => ({ at, k, g }))
  return take
}
