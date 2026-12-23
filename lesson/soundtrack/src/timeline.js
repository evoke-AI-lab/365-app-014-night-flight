import { validScore } from './scoring.js'
import { discs, scenes } from './catalog.js'
import { validateBeat } from './house.js'
const fmt = 'DD365-MV1'
export const maxShot = 8,
  maxSecs = 30,
  maxBytes = 90 * 1024 * 1024
export const snaps = ['cut', 'fade']
export const arrKeys = discs.flatMap((d) => [d.id + '-a', d.id + '-b'])
const validKey = (k) => arrKeys.includes(k) || k === 'custom'
export const duration = (p) => Math.round(p.shots.reduce((s, x) => s + x.dur, 0) * 100) / 100
export const startOf = (p, i) => Math.round(p.shots.slice(0, i).reduce((s, x) => s + x.dur, 0) * 100) / 100
export const between = (n, a, b) => Math.min(b, Math.max(a, n))
export const roundTime = (t) => Math.round(t * 100) / 100
export const textOK = (s, n = 60) =>
  typeof s === 'string' && [...s].length <= n && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s)
export function locate(p, t) {
  let at = 0
  for (let [i, shot] of p.shots.entries()) {
    if (t < roundTime(at + shot.dur) || i === p.shots.length - 1)
      return { i, shot, at, local: between(t - at, 0, shot.dur) }
    at = roundTime(at + shot.dur)
  }
}
export function makeShot(ref, dur = 4, cut = 'cut') {
  return { ref, dur, cut, caption: '', in: 0, fit: 'fill', x: 0.5, y: 0.5 }
}
export const motionNames = ['維港夜航', '雨裏的電車', '音浪舞台']
export function stockStory(i = 0, key = 'swing-a') {
  const s = scenes[i]
  // First image is the one the student chose. A continuous shot connects to a contrasting view.
  const refs = [
    ['s0', 'm0', 's1'],
    ['s1', 'm1', 's0'],
    ['s2', 'm2', 's6'],
    ['s3', 's4', 'm2'],
    ['s4', 'm2', 's6'],
    ['s5', 'm0', 's7'],
    ['s6', 's3', 's7'],
    ['s7', 's0', 'm0'],
  ][i]
  return {
    version: 1,
    title: s.place,
    key,
    ratio: 'wide',
    offset: 0,
    shots: refs.map((ref, n) => makeShot(ref, 4, n === 2 ? 'fade' : 'cut')),
    note: '',
  }
}
export const maxDur = (p, n, meta) =>
  Math.max(
    0.6,
    roundTime(
      Math.min(
        maxSecs - duration(p) + p.shots[n].dur,
        12,
        meta?.type === 'clip' ? meta.seconds - p.shots[n].in : 12,
      ),
    ),
  )
export function validateMovie(p, meta = {}, span = Infinity) {
  function check(x) {
    if (!x) throw new Error('工程檔的格式或鏡頭資料不正確。原有作品已保留。')
  }
  check(
    p?.version === 1 &&
      textOK(p.title, 40) &&
      textOK(p.note, 250) &&
      ['wide', 'tall', 'square'].includes(p.ratio) &&
      validKey(p.key),
  )
  check(p.score === undefined || validScore(p.score))
  check(p.key !== 'custom' || validateBeat(p.beat))
  check(Number.isFinite(p.offset) && p.offset >= 0 && p.offset < Math.min(60, span))
  check(Array.isArray(p.shots) && p.shots.length > 0 && p.shots.length <= maxShot)
  for (let shot of p.shots) {
    check(shot && typeof shot.ref === 'string' && /^(s[0-7]|m[0-2]|u\d{1,8})$/.test(shot.ref))
    check(Number.isFinite(shot.dur) && shot.dur >= 0.6 && shot.dur <= 12 && roundTime(shot.dur) === shot.dur)
    check(snaps.includes(shot.cut) && textOK(shot.caption, 42) && ['fill', 'fit'].includes(shot.fit))
    check([shot.x, shot.y].every((t) => Number.isFinite(t) && t >= 0 && t <= 1))
    check(Number.isFinite(shot.in) && shot.in >= 0 && shot.in <= 120)
    if (shot.ref.startsWith('u')) {
      const asset = meta[shot.ref]
      check(asset && ['clip', 'image'].includes(asset.type))
      if (asset.type === 'clip') check(shot.dur + shot.in <= asset.seconds + 0.012)
      else check(shot.in === 0)
    } else check(shot.in === 0)
  }
  check(duration(p) <= maxSecs)
  return p
}
export const usedRefs = (p) => [...new Set(p.shots.map((s) => s.ref).filter((s) => /^u/.test(s)))]
export function projectFile(p, pool) {
  const files = usedRefs(p).map((ref) => {
    const a = pool[ref]
    return { ref, name: a.name, mime: a.blob.type, size: a.blob.size }
  })
  const header = new TextEncoder().encode(JSON.stringify({ fmt, p, files }))
  const u = new DataView(new ArrayBuffer(4))
  u.setUint32(0, header.length, true)
  return new Blob([fmt + '\n', u, header, ...files.map((f) => pool[f.ref].blob)], {
    type: 'application/octet-stream',
  })
}
export async function parseProject(blob) {
  const bad = () => {
    throw new Error('請選擇由本剪輯室儲存的 .dd365 工程檔。')
  }
  if (blob.size > maxBytes + 120000 || blob.size < 12) bad()
  const prefix = fmt.length + 1
  if ((await blob.slice(0, prefix).text()) !== fmt + '\n') bad()
  const len = new DataView(await blob.slice(prefix, prefix + 4).arrayBuffer()).getUint32(0, true)
  if (len > 100000) bad()
  let off = prefix + 4 + len,
    doc
  try {
    doc = JSON.parse(await blob.slice(prefix + 4, off).text())
  } catch {
    bad()
  }
  const { p, files } = doc || {}
  if (!p || doc.fmt !== fmt || !Array.isArray(files) || files.length > maxShot) bad()
  let items = Object.create(null)
  for (let f of files) {
    if (
      !f ||
      typeof f.ref !== 'string' ||
      !/^u\d{1,8}$/.test(f.ref) ||
      items[f.ref] ||
      !Number.isInteger(f.size) ||
      f.size < 1 ||
      off + f.size > blob.size ||
      !textOK(f.name, 120) ||
      !validMime(f.mime)
    )
      bad()
    items[f.ref] = { blob: blob.slice(off, off + f.size, f.mime), name: f.name }
    off += f.size
  }
  if (
    off !== blob.size ||
    !Array.isArray(p.shots) ||
    !p.shots.length ||
    p.shots.length > maxShot ||
    p.shots.some((s) => !s || typeof s.ref !== 'string')
  )
    bad()
  if (Object.values(items).reduce((n, m) => n + m.blob.size, 0) > maxBytes) bad()
  const set = usedRefs(p)
  if (files.length !== set.length || !set.every((x) => items[x])) bad()
  return { p, items }
}
export function validMime(mime) {
  return (
    typeof mime === 'string' && /^(image\/(jpeg|png|webp|avif)|video\/(mp4|webm|quicktime|x-m4v))$/.test(mime)
  )
}
export function nearbyCut(p, i, timing) {
  if (i < 0 || i >= p.shots.length - 1) return null
  const cut = startOf(p, i + 1)
  const a = p.shots[i],
    b = p.shots[i + 1]
  let candidates = timing.attacks.flatMap((t) =>
    [0, 1, 2, 3].map((m) => roundTime(t + timing.duration * m - p.offset)),
  )
  return (
    candidates
      .filter((t) => {
        const diff = roundTime(t - cut)
        return (
          Math.abs(diff) < 1.25 &&
          a.dur + diff >= 0.6 &&
          b.dur - diff >= 0.6 &&
          a.dur + diff <= 12 &&
          b.dur - diff <= 12
        )
      })
      .sort((x, y) => Math.abs(x - cut) - Math.abs(y - cut))[0] ?? null
  )
}

// At the midpoint of a dip to black an exact still is indistinguishable
// from a missing picture. Only study aids use the bracket, never the movie.
export function fadeBracket(p, time) {
  for (let i = 1; i < p.shots.length; i++) {
    if (p.shots[i].cut !== 'fade') continue
    const t = startOf(p, i)
    if (Math.abs(Math.round(time * 100) - Math.round(t * 100)) > 4) continue
    return [
      roundTime(t - Math.min(0.3, p.shots[i - 1].dur / 2)),
      roundTime(t + Math.min(0.3, p.shots[i].dur / 2)),
    ]
  }
  return null
}
