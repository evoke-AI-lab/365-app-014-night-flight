// Nine columns, five heights. Keep flight, design validation, hints, music,
// and the exported film on the same discrete timeline.
export const arrows = { u: '↗', '.': '→', d: '↘' },
  stepNames = { u: '升高', '.': '直飛', d: '下降' }
export const rows = ['la', 'sol', 'mi', 're', 'do'],
  types = ['', 'star', 'storm', 'shield']
export const stepOf = (k) => ({ u: -1, '.': 0, d: 1 })[k]
export const melody = (y) => 16 - y
export const emptyMap = () => ({ wind: false, items: [] })
export const byKey = (x, y) => (x - 1) * 5 + y
export const starCount = (m) => m.items.reduce((a, r) => a + (r[2] === 'star'), 0)
export function validMap(m) {
  if (!m || typeof m.wind !== 'boolean' || !Array.isArray(m.items) || m.items.length > 45) return false
  const set = new Set()
  for (const p of m.items) {
    if (
      !Array.isArray(p) ||
      p.length !== 3 ||
      !Number.isInteger(p[0]) ||
      p[0] < 1 ||
      p[0] > 9 ||
      !Number.isInteger(p[1]) ||
      p[1] < 0 ||
      p[1] > 4 ||
      !types.slice(1).includes(p[2])
    )
      return false
    set.add(byKey(p[0], p[1]))
  }
  return set.size === m.items.length
}
const fromPath = (name, tip, tape, positions, storm = [], shields = [], wind = false) => {
  let y = 2
  const items = []
  for (const [i, k] of [...tape].entries()) {
    const x = i + 1
    y += stepOf(k)
    if (positions.includes(x)) items.push([x, y, 'star'])
    if (wind && x % 3 === 0) y = Math.max(y - 1, 0)
  }
  for (let [x, y] of storm) items.push([x, y, 'storm'])
  for (let [x, y] of shields) items.push([x, y, 'shield'])
  const map = { items, wind }
  if (!validMap(map)) throw Error('關卡格子重疊 ' + name)
  return { name, tip, map }
}
export const levels = [
  fromPath(
    '維港夜曲',
    '試把首三步重複三次。星星愈高，音也愈高。',
    'u.du.du.d',
    [1, 2, 3, 4, 5, 6, 7, 8, 9],
    [
      [2, 3],
      [5, 3],
      [8, 3],
    ],
  ),
  fromPath(
    '天星碼頭',
    '同一個節奏，能否讓紙鳥在高低之間往返？',
    'dduudduu.',
    [2, 4, 6, 8, 9],
    [
      [2, 2],
      [4, 4],
      [5, 1],
      [7, 2],
    ],
  ),
  fromPath(
    '避雨航線',
    '星星之間沒有指定路線。哪條航線可以用最少積木？',
    'u..d..u..',
    [1, 5, 8, 9],
    [
      [3, 0],
      [4, 3],
      [6, 3],
      [8, 0],
    ],
  ),
  fromPath(
    '穿過雷雲',
    '先拿藍色護盾。每次碰到雷雲，都會用去一個護盾。',
    'u.du.du.d',
    [1, 3, 6, 9],
    [
      [5, 0],
      [5, 1],
      [5, 2],
      [5, 3],
      [5, 4],
      [7, 3],
    ],
    [[2, 1]],
  ),
  fromPath(
    '海風借力',
    '每逢第 3、6、9 格，先接星星，再被風吹高一行。',
    'd..d..d..',
    [2, 3, 5, 6, 8, 9],
    [
      [1, 1],
      [4, 1],
      [7, 1],
    ],
    [],
    true,
  ),
  fromPath(
    '燈塔回信',
    '雷雲擋住了航道。記得先取護盾，再利用上升氣流。',
    'u.dd..d..',
    [1, 4, 6, 8, 9],
    [
      [3, 0],
      [3, 1],
      [3, 2],
      [3, 3],
      [3, 4],
      [5, 3],
      [7, 2],
    ],
    [[2, 1]],
    true,
  ),
  fromPath(
    '夜空留白',
    '比較兩條可行的路。少一個重複積木，整個程式會否反而更長？',
    'du.du.du.',
    [1, 3, 6, 7, 9],
    [
      [4, 2],
      [5, 3],
      [8, 1],
      [8, 4],
    ],
  ),
  fromPath(
    '最後一班船',
    '連續兩道雷雲。哪一步先取護盾，哪一步要借風向上？',
    'd..d..d..',
    [3, 6, 9],
    [
      [2, 0],
      [2, 1],
      [2, 2],
      [2, 3],
      [2, 4],
      [5, 0],
      [5, 1],
      [5, 2],
      [5, 3],
      [5, 4],
      [7, 1],
      [8, 2],
    ],
    [
      [1, 3],
      [4, 3],
    ],
    true,
  ),
]
export const raw = (tape) => [...tape].map((k) => ({ body: k, times: 1 }))
export const unfold = (program) => program.map((g) => g.body.repeat(g.times)).join('')
export const priceOf = (program) => program.reduce((s, g) => s + g.body.length + (g.times > 1 ? 1 : 0), 0)
export function validBlocks(p) {
  return (
    Array.isArray(p) &&
    p.length <= 9 &&
    p.every(
      (b) =>
        b &&
        typeof b.body === 'string' &&
        /^[u.d]{1,4}$/.test(b.body) &&
        Number.isInteger(b.times) &&
        b.times >= 1 &&
        b.times <= 9 &&
        (b.times !== 1 || b.body.length === 1),
    ) &&
    unfold(p).length <= 9
  )
}
export function replacement(blocks, index, k) {
  const all = unfold(blocks)
  if (index >= all.length) return all.length < 9 ? [...blocks, ...raw(k)] : blocks
  let x = 0
  return blocks.flatMap((b) => {
    const s = b.body.repeat(b.times),
      i = index - x
    x += s.length
    return i >= 0 && i < s.length && s[i] !== k ? raw(s.slice(0, i) + k + s.slice(i + 1)) : [b]
  })
}
// Optimal non-nested encoding. Each arrow costs one block, plus one
// per repeat wrapper. Prefer a repeated motif over a tie of single arrows.
const memo = new Map([['', []]])
export function compress(tape) {
  if (!/^[ud.]{0,9}$/.test(tape)) throw Error('指令格式錯誤。')
  if (memo.has(tape)) return memo.get(tape)
  let best = [{ body: tape[0], times: 1 }, ...compress(tape.slice(1))],
    cost = priceOf(best)
  for (let n = 1; n <= tape.length / 2; n++) {
    const body = tape.slice(0, n)
    for (let times = 2; times * n <= tape.length && tape.startsWith(body.repeat(times)); times++) {
      const test = [{ body, times }, ...compress(tape.slice(times * n))],
        v = priceOf(test)
      if (v < cost || (v === cost && test.length < best.length)) {
        best = test
        cost = v
      }
    }
  }
  memo.set(tape, best)
  return best
}
export function commandText(b) {
  return b
    .map((r) =>
      r.times === 1 ? arrows[r.body] : '〔' + [...r.body].map((k) => arrows[k]).join('') + '〕×' + r.times,
    )
    .join(' ')
}
export function simulate(map, tape) {
  const frames = [
    { x: 0, y: 2, land: 2, hearts: 1, stars: 0, score: 0, shield: 0, hits: [], end: '', why: '', note: null },
  ]
  let earliest = 0
  for (const k of tape) {
    const prev = frames.at(-1)
    if (prev.end || prev.x >= 9) break
    const x = prev.x + 1,
      dest = prev.y + stepOf(k),
      land = Math.min(4, Math.max(0, dest)),
      column = map.items.filter((m) => m[0] === x)
    const touched = column.find((v) => v[1] === land)?.[2]
    let shield = prev.shield,
      stars = prev.stars,
      why = '',
      y = land,
      end = '',
      note = null
    if (dest !== land) {
      why = '已到達' + (dest < 0 ? '最高' : '最低') + '一行，不能再' + stepNames[k] + '。'
      end = '越界'
    } else if (touched === 'storm') {
      if (!shield) {
        why = '碰到雷雲。先取護盾，或繞過雷雲。'
        end = '雷雲'
      } else {
        shield--
        why = '用去一個護盾。'
      }
    } else if (touched === 'shield') {
      shield++
      why = '取得一個護盾。'
    } else if (touched === 'star') {
      stars++
      note = melody(land)
      why = '接到星星，奏出 ' + rows[land] + '。'
    }
    const skip = column.some((v) => v[2] === 'star' && v[1] !== land)
    if (!end && skip) why += '錯過了這一格的星星。'
    if ((skip || end) && !earliest) earliest = x
    if (!end && map.wind && x % 3 === 0) {
      y = Math.max(0, y - 1)
      why += land ? '氣流使紙鳥升高一行。' : '已在最高一行。'
    }
    if (x === 9 && !end) end = earliest ? '漏星' : '到達'
    frames.push({
      x,
      y,
      land,
      hearts: +!['雷雲', '越界'].includes(end),
      stars,
      score: stars * 10,
      shield,
      hits: touched && dest === land ? [touched] : [],
      end,
      why,
      note,
      command: k,
    })
  }
  return { frames, earliest, win: frames.at(-1).end === '到達' && starCount(map) > 0 }
}
// Enumerate feasible prefixes only, then minimise each feasible complete
// route's exact block cost. No sampling or external service is involved.
export function solve(map) {
  const cols = Array.from({ length: 10 }, () => new Map())
  for (const [x, y, k] of map.items) cols[x].set(y, k)
  const winners = []
  let far = 0
  function walk(x, y, shield, path) {
    far = Math.max(far, x - 1)
    if (x === 10) {
      winners.push(path)
      return
    }
    const col = cols[x]
    for (const k of '.ud') {
      let aim = y + stepOf(k)
      if (aim < 0 || aim > 4) continue
      const tile = col.get(aim)
      if ([...col].some(([j, t]) => t === 'star' && j !== aim) || (tile === 'storm' && !shield)) continue
      if (map.wind && x % 3 === 0) aim = Math.max(aim - 1, 0)
      walk(x + 1, aim, shield + (tile === 'shield' ? 1 : tile === 'storm' ? -1 : 0), path + k)
    }
  }
  if (starCount(map)) walk(1, 2, 0, '')
  const costs = winners.map((t) => priceOf(compress(t)))
  const min = winners.length ? Math.min(...costs) : null
  return { min, count: winners.length, far, all: winners, short: winners.filter((_, i) => costs[i] === min) }
}
export function guidance(plan, tape) {
  if (!plan.count) return null
  let i = tape.length
  while (i > 0 && !plan.all.some((path) => path.startsWith(tape.slice(0, i)))) i--
  const tail = plan.all.filter((path) => path.startsWith(tape.slice(0, i)))
  const options = [...new Set(tail.map((t) => t[i]))].filter(Boolean)
  return { at: i + 1, options, alternatives: tail.length }
}
// 90 cell bits plus the wind flag and four check bits. The 19-character
// base-32 code is deliberately opaque to the solution and contains no answer.
const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
export function mapCode(m) {
  if (!validMap(m)) throw Error('不完整的關卡。')
  const board = Array(45).fill(0)
  for (const [x, y, k] of m.items) board[byKey(x, y)] = types.indexOf(k)
  let n = m.wind ? 1n : 0n,
    check = 3
  for (const [i, v] of board.entries()) {
    n = n * 4n + BigInt(v)
    check = (check + v * (2 * i + 1)) % 16
  }
  n = n * 16n + BigInt(check ^ (m.wind ? 9 : 0))
  let code = ''
  for (let i = 0; i < 19; i++) {
    code = alphabet[Number(n % 32n)] + code
    n >>= 5n
  }
  return code
}
export function decodeMap(code) {
  const s = code
    .trim()
    .split('#play-')
    .at(-1)
    .replace(/^DD14-/i, '')
    .replace(/[-\s]/g, '')
    .toUpperCase()
  if (s.length !== 19 || [...s].some((v) => !alphabet.includes(v)))
    throw Error('請核對十九個英文字母或數字的關卡代碼。')
  let n = 0n
  for (const k of s) n = n * 32n + BigInt(alphabet.indexOf(k))
  n >>= 4n
  const items = []
  for (let i = 44; i >= 0; i--) {
    const v = Number(n % 4n)
    if (v) items.unshift([1 + Math.floor(i / 5), i % 5, types[v]])
    n >>= 2n
  }
  const map = { wind: !!n, items }
  if (mapCode(map) !== s) throw Error('代碼未能通過檢查，請再核對一次。')
  return map
}
export function validGame(o) {
  return !!(
    o &&
    validMap(o.map) &&
    validBlocks(o.blocks) &&
    Array.isArray(o.badges) &&
    o.badges.length === levels.length &&
    o.badges.every((x) => Number.isInteger(x) && x >= 0 && x <= 3) &&
    Number.isInteger(o.level) &&
    o.level >= -1 &&
    o.level < levels.length &&
    (o.level === -1 || mapCode(o.map) === mapCode(levels[o.level].map))
  )
}

// Compose in the same five pitch rows as the flight. A leap consumes one
// column per row traversed. Only the landing cell sounds. -1 is a rest.
export function tuneMap(notes) {
  if (
    !Array.isArray(notes) ||
    notes.length > 10 ||
    notes.some((n) => !Number.isInteger(n) || n < -1 || n > 4)
  )
    throw Error('請選用五個音符或休止。')
  let y = 2,
    x = 0
  const map = emptyMap(),
    steps = []
  for (const next of notes) {
    const pitch = next < 0 ? y : next
    const delta = Math.sign(pitch - y)
    const span = Math.max(1, Math.abs(pitch - y))
    for (let n = 1; n <= span; n++) {
      x++
      y += delta
      const heard = next !== -1 && n === span
      if (heard) map.items.push([x, y, 'star'])
      steps.push({ x, y, heard, fromInput: n === span })
    }
  }
  const room = x <= 9
  return { needed: x, steps, fits: room, map: room && map.items.length ? map : null }
}

// The flight, the composer's audition and the film advance at 80 steps/min.
// Reserve 6 frames at 24 fps before flight and leave time for the last note.
export const stepSeconds = 0.75,
  leadSeconds = 0.25
export function starNotes(frames) {
  return frames.filter((s) => s.note != null).map((s) => ({ at: leadSeconds + stepSeconds * s.x, k: s.note }))
}
