import { trial, faulty, solution, tests, names } from './flight.js'
// A step is evaluated on entry to one cell. Contacts are frozen *before*
// the ordered program runs and do not change when wind moves the paper bird.
export function replay(m, rules, tape, step) {
  const frames = trial(m, rules, tape, true),
    current = frames[step]
  if (!current || !step) return { frames, step, current: null, rows: [] }
  let state = current.contact
  const rows = rules.map(([key, choice], i) => {
    const rule = m.rows.find((x) => x.key === key)
    const record = current.trace.find((t) => t.k === key)
    const before = state
    if (record) state = record.after
    return {
      key,
      i,
      event: rule.event,
      choices: rule.choices,
      description: rule.choices[choice],
      choice,
      result: record?.result || '未觸發',
      from: before,
      to: state,
      hit: !!record,
      skipped: !!record?.skipped,
    }
  })
  return {
    frames,
    step,
    current,
    rows,
    objects: current.hits.map((t) => names[t]).join(' ＋ ') || '沒有碰到物件',
  }
}
export function inspectFlight(m, oldRules, rules, tape, at) {
  const before = trial(m, oldRules, tape)
  const target = trial(m, solution(m), tape)
  const actual = trial(m, rules, tape)
  const step = Math.min(at, target.length - 1, before.length - 1, actual.length - 1)
  if (step < 1) return null
  const a = replay(m, oldRules, tape, step)
  const b = replay(m, rules, tape, step)
  const goal = target[step]
  const fail = faulty(actual, target)
  const pass = tests(m, rules).filter((t) => t.fail < 0).length
  const correct = faulty([null, b.current], [null, goal]) < 0
  return {
    a,
    b,
    step,
    goal,
    correct,
    fail,
    pass,
    changed: JSON.stringify(oldRules) !== JSON.stringify(rules),
  }
}
export function stepState(frame, n) {
  const record = n === 0 ? frame.current.contact : frame.rows[n - 1].to
  return { ...frame.current, ...record }
}
export function moved(rules, from, to) {
  const list = rules.map(([k, n]) => [k, n])
  if ([from, to].every((i) => Number.isInteger(i) && i >= 0 && i < list.length)) {
    const [row] = list.splice(from, 1)
    list.splice(to, 0, row)
  }
  return list
}
export function metric(m, f) {
  if (!f) return '未到達'
  if (m.id === 'B03') return f.hearts + ' 心 · ' + (f.end === '失去動力' ? '停止' : f.end || '繼續')
  if (m.id === 'B04') return '第 ' + (f.y + 1) + ' 行'
  if (m.id === 'B06') return f.hearts + ' 心 · ' + f.shield + ' 盾'
  return f.score + ' 分'
}
export function stepMetric(m, a, b) {
  return comparison(m, a, a, b).slice(1)
}
// Use a common quantity for all three readouts, even for a fault outside
// the normal focus of the lesson (e.g. incorrect point value on B06).
export function comparison(m, before, now, goal) {
  const frames = [before, now, goal]
  if (frames.some((f) => !f)) return frames.map((f) => metric(m, f))
  const chosen = faulty([null, now], [null, goal]) < 0 ? before : now
  if (chosen.score !== goal.score) return frames.map((f) => f.score + ' 分')
  if (chosen.hearts !== goal.hearts || chosen.shield !== goal.shield)
    return frames.map((f) => f.hearts + ' 心' + (m.id === 'B06' ? ' · ' + f.shield + ' 盾' : ''))
  if (chosen.end !== goal.end) return frames.map((f) => f.end || '繼續飛行')
  if (chosen.y !== goal.y) return frames.map((f) => '第 ' + (f.y + 1) + ' 行')
  if (chosen.stars !== goal.stars) return frames.map((f) => f.stars + ' 顆星')
  return frames.map((f) => metric(m, f))
}
