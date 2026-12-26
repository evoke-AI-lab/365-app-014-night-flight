// A small, fully local four-part synthesizer. All sound is generated from
// oscillators and deterministic noise, without loops or recorded samples.
export const parts = ['底鼓', '拍手與鈸', '合成低音', '和弦與旋律']
export const initialBeat = () => ({ bpm: 124, rows: [0x55, 0xee, 0xb6, 0x49], v: 0 })
export const beatB = () => ({ bpm: 128, rows: [0x55, 0xee, 0x99, 0xa6], v: 1 })
const freq = (m) => 440 * 2 ** ((m - 69) / 12)
const pi = Math.PI * 2
const sine = (t) => Math.sin(pi * t)
function kick(t) {
  return (0.79 * sine(50 * t + 3.9 * (1 - Math.exp(-44 * t))) + 0.07 * sine(97 * t)) * Math.exp(-11 * t)
}
const palettes = [
  [
    [38, [57, 60, 64, 65]],
    [34, [53, 57, 60, 62]],
    [41, [53, 57, 60, 64]],
    [36, [55, 58, 62, 64]],
  ],
  [
    [33, [55, 60, 64, 67]],
    [41, [53, 57, 60, 64]],
    [36, [55, 60, 62, 64]],
    [43, [55, 59, 62, 65]],
  ],
]
export function validateBeat(b) {
  return (
    b &&
    Number.isInteger(b.bpm) &&
    b.bpm >= 90 &&
    b.bpm <= 145 &&
    [0, 1].includes(b.v) &&
    Array.isArray(b.rows) &&
    b.rows.length === 4 &&
    b.rows.every((n) => Number.isInteger(n) && n >= 0 && n < 256) &&
    b.rows.some(Boolean)
  )
}
export function generate(b, bars = 16, rate = 32000) {
  if (!validateBeat(b)) throw new Error('請至少保留一個發聲格。')
  const tick = 30 / b.bpm,
    total = Math.round(8 * bars * tick * rate)
  const data = new Float32Array(total),
    air = new Float32Array(total)
  let state = 2983427,
    prev = 0
  const noise = () => (state = Math.imul(48271, state) >>> 0) / 2147483648 - 1
  for (let counter = 0; counter < bars * 8; counter++) {
    const step = counter % 8,
      bar = counter >> 3
    const [bass, chord] = palettes[b.v][bar % 4]
    const start = Math.round(counter * tick * rate),
      steps = b.rows.map((m) => m & (1 << step))
    const bassPitch = freq(bass + ([3, 7].includes(step) ? 12 : 0) + (step === 6 && bar % 2 ? 7 : 0))
    const bend = bar % 4 === 3 && step === 7
    const chords = chord.map(freq),
      lead = freq(chord[[1, 3, 2, 0, 2, 1, 3, 2][(step + bar) % 8]] + 12)
    for (let t0 = 0, span = Math.min(total - start, Math.round(0.49 * rate)); t0 < span; t0++) {
      let t = t0 / rate,
        x = start + t0,
        v = 0
      if (steps[0]) v += kick(t) + 0.063 * noise() * Math.exp(-330 * t)
      if (steps[1]) {
        const nz = noise(),
          highpass = nz - prev
        prev = nz
        if (step % 2)
          v +=
            (0.12 * highpass + 0.033 * (sine(t * 4064) + sine(5521 * t) + sine(7151 * t))) * Math.exp(-t * 25)
        else
          v +=
            0.23 * nz * (1 + (0.018 > t ? 0.86 * sine(t * 116) : 0)) * Math.exp(-25 * t) +
            0.15 * sine(t * 186) * Math.exp(-27 * t)
      }
      if (steps[2] && t < tick * 0.95) {
        const w = t * bassPitch,
          env = (1 - Math.exp(-t * 260)) * Math.exp(-5 * t) * Math.min(1, (tick * 0.95 - t) * 74)
        const pump = steps[0] ? 0.12 + 0.88 * Math.min(1, t * 12) : 1
        v +=
          0.41 *
          env *
          pump *
          Math.tanh(1.3 * sine(w) + 0.37 * sine(2 * w) + 0.21 * sine(3 * w) + 0.11 * sine(6 * w))
      }
      if (steps[3]) {
        let a = 0
        for (const f of chords) {
          const w = f * t
          a += sine(w) + 0.55 * sine(w * 1.005) + 0.34 * sine(2 * w) * Math.exp(-t * 10) + 0.22 * sine(3 * w)
        }
        const shape = (1 - Math.exp(-t * 230)) * Math.exp(-t * (bar % 4 === 2 ? 7.4 : 10.5))
        air[x] += a * 0.067 * shape
        if (bar % 8 < 6)
          air[x] += 0.115 * sine(lead * t + 0.25 * sine(lead * t * 0.5) * Math.exp(-12 * t)) * shape
      }
      if (bend && t < tick && b.rows[1] !== 0) v += 0.041 * noise() * (t / tick) ** 3
      data[x] += v
    }
  }
  const echo = Math.round(rate * tick * 1.5),
    l = new Float32Array(total),
    r = new Float32Array(total)
  for (let j = 0; j < total; j++) {
    let e = air[j],
      w = air[j - echo] || 0,
      k = air[j - 2 * echo] || 0
    if (j >= 3 * echo) air[j] += 0.09 * air[j - 3 * echo]
    let volume = 0.515 * Math.min(1, j / 100, (total - 1 - j) / 225)
    l[j] = volume * Math.tanh(1.2 * (data[j] + e + 0.12 * k + 0.26 * w))
    r[j] = volume * Math.tanh(1.2 * (data[j] + 0.9 * e + 0.27 * k + 0.084 * w + 0.11 * (air[j - 259] || 0)))
  }
  return { rate, l, r, seconds: total / rate }
}
export function pcmBuffer(ctx, a) {
  const out = ctx.createBuffer(2, a.l.length, a.rate)
  out.copyToChannel(a.l, 0)
  out.copyToChannel(a.r, 1)
  return out
}
export function waveFile(data) {
  let n = data.l.length,
    arr = new ArrayBuffer(44 + n * 4),
    v = new DataView(arr)
  const str = (at, t) => Array.from(t).forEach((s, i) => v.setUint8(at + i, s.charCodeAt(0)))
  const u32 = (at, s) => v.setUint32(at, s, true),
    u16 = (at, s) => v.setUint16(at, s, true)
  str(0, 'RIFF')
  u32(4, 36 + n * 4)
  str(8, 'WAVE')
  str(12, 'fmt ')
  u32(16, 16)
  u16(20, 1)
  u16(22, 2)
  u32(24, data.rate)
  u32(28, 4 * data.rate)
  u16(32, 4)
  u16(34, 16)
  str(36, 'data')
  u32(40, n * 4)
  for (let i = 0; i < n; i++) {
    v.setInt16(44 + i * 4, Math.round(data.l[i] * 32767), true)
    v.setInt16(46 + i * 4, Math.round(data.r[i] * 32767), true)
  }
  return new Uint8Array(arr)
}
