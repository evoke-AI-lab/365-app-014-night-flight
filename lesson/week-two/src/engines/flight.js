// A small closed instruction set. Simultaneous contacts are sampled
// before rules run. The ordered list is the only mutable program.
export const glyph = { '.': '→', u: '↗', d: '↘' }
export const names = { star: '星星', storm: '雷雲', shield: '護盾', gate: '終點' }
const common = [
  [3, 1, 'star'],
  [6, 3, 'star'],
  [9, 2, 'star'],
]
const pack = (id, name, question, brief, items, rows, tests, hint, why) => ({
  id,
  name,
  question,
  brief,
  items,
  rows,
  tests,
  hint,
  why,
})
const R = (key, event, choices, solution = 0, ops = choices.map((_, i) => i)) => ({
  key,
  event,
  choices,
  solution,
  ops,
})
const add = () => R('star', '碰到星星', ['分數 + 10', '分數設為 10', '分數 + 1'])
const end = () => R('end', '到達終點', ['結束本局'])
const hit = () => R('hit', '碰到雷雲', ['生命值 − 1', '生命值設為 1'])
const deck = (from, to, y) => Array.from({ length: to - from + 1 }, (_, i) => [from + i, y, 'star'])
export const missions = [
  pack(
    'B01',
    '最後一顆星',
    '紙鳥碰到最後一顆星，為甚麼只有零分？',
    '紙鳥在第九格到達終點。如果同時碰到星星，應先加分再結束本局。',
    common,
    [end(), add()],
    [
      ['直飛到底', '.........'],
      ['先飛高一格', 'u....d...'],
      ['避開終點星', '...d.....'],
    ],
    '同一格可以觸發兩個事件。應先執行哪一塊積木？',
    '「結束本局」會略過餘下規則。先加分，再結束。',
  ),
  pack(
    'B02',
    '消失的第二顆星',
    '收集了四顆星，為甚麼只有十分？',
    '每顆星值 10 分。加分時要保留原有的分數。',
    [
      [1, 1, 'star'],
      [2, 2, 'star'],
      [4, 2, 'star'],
      [6, 2, 'star'],
      [8, 2, 'star'],
    ],
    [R('star', '碰到星星', ['分數設為 10', '分數 + 10', '分數 + 1'], 1, [1, 0, 2]), end()],
    [
      ['四顆星', '.........'],
      ['只收集一顆', 'u........'],
      ['五顆星', 'ud.......'],
    ],
    '重看第二次碰到星星的情況。比較前後的分數，增加了多少分？',
    '「設為 10」會覆蓋原有數值。「加 10」才會保留原有得分。',
  ),
  pack(
    'B03',
    '零點生命',
    '兩點生命值已用盡，紙鳥為甚麼仍在飛行？',
    '開始時有兩點生命值。每次碰到雷雲扣一點，減至零時須在該格停止。',
    [
      [2, 2, 'storm'],
      [4, 2, 'star'],
      [6, 2, 'storm'],
      [8, 2, 'star'],
      [4, 0, 'star'],
    ],
    [
      hit(),
      R('dead', '每一格', ['生命值 < 0 就停止', '生命值 ≤ 0 就停止', '生命值 ≤ 1 就停止'], 1),
      add(),
      end(),
    ],
    [
      ['穿過兩朵雷雲', '.........'],
      ['避開第二朵', '....u....'],
      ['飛到高處', 'uu.......'],
    ],
    '零和負數有甚麼分別？扣減和檢查生命值，應先執行哪一項？',
    '扣減後須在同一格檢查生命值是否 ≤ 0。等到下一格才判斷，便會多走一步。',
  ),
  pack(
    'B04',
    '第三格的風',
    '每三格才起風，為甚麼紙鳥在第二格已經升高？',
    '紙鳥在第 3、6、9 格會被風吹高一行。先移到該格，收集星星後再升高。',
    [
      [1, 2, 'star'],
      [3, 2, 'star'],
      [5, 1, 'star'],
      [7, 0, 'star'],
    ],
    [add(), R('wind', '移動一格後', ['逢 2 格升高', '逢 3 格升高', '只在第 3 格升高'], 1), end()],
    [
      ['順風航線', '.........'],
      ['向下修正', '..d..d..d'],
      ['後段下潛', '.....d...'],
    ],
    '比較第二格和第六格。只寫「等於 3」會否遺漏下一次起風？',
    '當格數除以 3 的餘數為 0 時便會起風。到達最上方一行後，紙鳥不再升高。',
  ),
  pack(
    'B05',
    '三連星',
    '第一次集齊三顆星有獎勵，為甚麼第二次沒有？',
    '每顆星值 10 分，每集齊三顆再加 20 分。第六顆星同樣有獎勵。',
    [...deck(1, 7, 2), [4, 1, 'star']],
    [add(), R('bonus', '碰到星星後', ['只在第 3 顆加 20', '從第 3 顆起每顆加 20', '每 3 顆加 20'], 2), end()],
    [
      ['連續七顆星', '.........'],
      ['只收集三顆', '...d.....'],
      ['錯過兩顆星', 'u.d......'],
    ],
    '收集第三、第四和第六顆星時，加分應該相同嗎？',
    '計算星星總數除以三的餘數。收集第三和第六顆星時，餘數均為零，因此會觸發額外獎勵。',
  ),
  pack(
    'B06',
    '護盾慢一步',
    '在同一格取得護盾和碰到雷雲，還須扣減生命值嗎？',
    '先取得護盾，再抵擋雷擊。每面護盾只能使用一次。生命值歸零時立即停止。',
    [
      [2, 2, 'shield'],
      [2, 2, 'storm'],
      [5, 2, 'storm'],
      [8, 2, 'star'],
      [1, 1, 'shield'],
      [3, 1, 'star'],
    ],
    [
      R('guard', '碰到雷雲', ['有盾便擋，無盾扣一點', '消耗一面盾，無盾扣一點', '每次都扣一點'], 1),
      R('get', '碰到護盾', ['增加一面護盾']),
      R('dead', '每一格', ['生命值 ≤ 0 就停止'], 0, [1]),
      add(),
      end(),
    ],
    [
      ['同時碰到兩者', '.........'],
      ['先取得另一面護盾', 'ud.......'],
      ['單飛下半段', 'u..d.....'],
    ],
    '三條航線都要通過測試。調整執行次序後，檢查每次抵擋雷擊時是否用去了一面護盾。',
    '先取得護盾，再消耗一面護盾抵擋一次雷擊，最後檢查生命值。兩次雷擊不能只消耗一面護盾。',
  ),
]
export const getMission = (id) => missions.find((x) => x.id === id) || missions[0]
export const initial = (m) => m.rows.map((r) => [r.key, 0])
export function solution(m) {
  const priority = ['get', 'guard', 'hit', 'dead', 'star', 'bonus', 'wind', 'end']
  return m.rows
    .map((r) => [r.key, r.solution])
    .sort((a, b) => priority.indexOf(a[0]) - priority.indexOf(b[0]))
}
export function validRules(m, rules) {
  return (
    Array.isArray(rules) &&
    rules.length === m.rows.length &&
    rules.every(
      (k) =>
        Array.isArray(k) &&
        k.length === 2 &&
        Number.isInteger(k[1]) &&
        m.rows.some((r) => r.key === k[0] && r.choices[k[1]]),
    ) &&
    new Set(rules.map((r) => r[0])).size === rules.length
  )
}
export function validTape(t) {
  return typeof t === 'string' && /^[ud.]{0,9}$/.test(t)
}
const stateOf = ({ score, hearts, shield, stars, end, y }) => ({ score, hearts, shield, stars, end, y })
export function trial(m, rules, tape, capture = false) {
  const start = {
    x: 0,
    y: 2,
    score: 0,
    stars: 0,
    shield: 0,
    hearts: 2,
    end: '',
    hits: [],
    trace: [],
    command: '',
  }
  const frames = [start]
  for (const command of tape) {
    const old = frames.at(-1)
    if (old.end) break
    const x = old.x + 1,
      y = Math.max(0, Math.min(4, old.y + { u: -1, d: 1, '.': 0 }[command]))
    const hits = m.items.filter(([a, b]) => a === x && b === y).map((i) => i[2])
    if (x === 9) hits.push('gate')
    const saw = (k) => hits.includes(k)
    const s = { ...old, command, x, y, land: y, hits, trace: [], stars: old.stars + (saw('star') ? 1 : 0) }
    if (capture) s.contact = stateOf(s)
    const run = (k, index) => {
      switch (k) {
        case 'star':
          if (!saw('star')) return
          if (index === 0) s.score += 10
          else if (index === 1) s.score = 10
          else s.score += 1
          break
        case 'dead':
          if (index === 0 ? s.hearts < 0 : index === 1 ? s.hearts <= 0 : s.hearts <= 1) s.end = '失去動力'
          break
        case 'hit':
          if (!saw('storm')) return
          s.hearts = index === 0 ? s.hearts - 1 : 1
          break
        case 'wind':
          if (index === 2 ? x === 3 : x % (index === 0 ? 2 : 3) === 0) s.y = Math.max(0, y - 1)
          break
        case 'bonus':
          if (!saw('star')) return
          if (index === 0 ? s.stars === 3 : index === 1 ? s.stars >= 3 : s.stars % 3 === 0) s.score += 20
          break
        case 'guard':
          if (!saw('storm')) return
          if (index === 2 || !s.shield) s.hearts--
          else if (index === 1) s.shield--
          break
        case 'get':
          if (!saw('shield')) return
          s.shield++
          break
        case 'end':
          if (!saw('gate')) return
          s.end = '到達'
          break
      }
      return true
    }
    for (const [k, c] of rules) {
      const r = m.rows.find((row) => row.key === k)
      const on = { star: 'star', hit: 'storm', end: 'gate', get: 'shield', guard: 'storm', bonus: 'star' }[k]
      if (on && !saw(on)) continue
      const a = { ...s },
        skipped = !!s.end
      if (!skipped) run(k, r.ops[c])
      let detail = [
        ['score', '分數'],
        ['hearts', '生命值'],
        ['shield', '護盾'],
        ['y', '高度'],
        ['end', '結果'],
      ]
        .flatMap(([v, label]) =>
          s[v] === a[v]
            ? []
            : [v === 'end' ? s.end : v === 'y' ? '升高一行' : label + ' ' + a[v] + ' → ' + s[v]],
        )
        .join('、')
      s.trace.push({
        ...(capture ? { before: stateOf(a), after: stateOf(s) } : {}),
        k,
        skipped,
        rule: r.choices[c],
        result: skipped ? '已完場，略過' : detail || '數值不變',
      })
    }
    frames.push(s)
  }
  return frames
}
export function faulty(a, b) {
  const n = Math.max(a.length, b.length)
  for (let i = 1; i < n; i++) {
    if (!a[i] || !b[i]) return i - 1
    if (['x', 'y', 'score', 'hearts', 'end', 'shield', 'stars'].some((k) => a[i][k] !== b[i][k])) return i
  }
  return -1
}
export function tests(m, rules) {
  return m.tests.map(([name, tape]) => {
    const want = trial(m, solution(m), tape),
      actual = trial(m, rules, tape)
    return { name, tape, want, actual, fail: faulty(want, actual) }
  })
}

// Exhaustive finite-state check. Future contact and all rules depend only on x,
// height and these counters. Equal states can share their suffix tree, as long
// as the number of prefixes reaching them is retained. A stopped flight has
// the same outcome for every unused suffix. No comparison of hidden trace text.
export function allPaths(m, rules) {
  const expected = solution(m),
    limit = 3 ** 9
  let frontier = [{ prefix: '', ways: 1 }],
    tested = 0,
    bad = 0,
    first = '',
    distinct = 0
  const failures = Array.from({ length: 9 }, (_, i) => ({ step: i + 1, count: 0, example: '' }))
  for (let t = 1; t <= 9; t++) {
    const updated = new Map(),
      tails = 3 ** (9 - t)
    for (const { prefix, ways } of frontier) {
      for (const cmd of ['.', 'u', 'd']) {
        const tape = prefix + cmd
        const a = trial(m, rules, tape),
          b = trial(m, expected, tape)
        const f = a.at(-1)
        distinct++
        if (faulty(a, b) !== -1) {
          if (!first) first = tape
          failures[t - 1].count += ways * tails
          if (!failures[t - 1].example) failures[t - 1].example = tape
          bad += ways * tails
          tested += ways * tails
          continue
        }
        if (f.end || t === 9) {
          tested += ways * tails
          continue
        }
        const id = [f.y, f.score, f.stars, f.hearts, f.shield].join('/')
        const known = updated.get(id)
        if (known) known.ways += ways
        else updated.set(id, { prefix: tape, ways })
      }
    }
    frontier = [...updated.values()]
  }
  if (tested !== limit) throw new Error('incomplete flight coverage')
  return { total: tested, bad, first, distinct, failures }
}
export function prediction(m, frames) {
  const last = frames.at(-1)
  if (m.id === 'B03') return { label: '照現有程式，飛到第幾格就停？', unit: ' 格', answer: last.x }
  if (m.id === 'B04') return { label: '最後紙鳥位於從上數第幾行？', unit: ' 行', answer: last.y + 1 }
  if (m.id === 'B06') return { label: '飛完這條航線，還有多少點生命值？', unit: ' 點', answer: last.hearts }
  return { label: '按現有程式飛完這條航線，會得到多少分？', unit: ' 分', answer: last.score }
}
