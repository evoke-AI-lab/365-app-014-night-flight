import { expect, it } from 'vitest'

const model = '../lesson/profile.mjs'

it('gives the writer a ready bilingual investigation while the trial copy carries only public fields', async () => {
  const { sample, points, issues, rehearsal, start, strip } = await import(model)
  for (const en of [false, true]) {
    const p = sample(2, en)
    expect(p.id).toMatch(/^EXAMPLE3/)
    expect(p.context).toContain('12°C')
    expect(p.items.map((item: any) => item.type)).toEqual(['one', 'many', 'short'])
    expect(points(p)).toBe(10)
    expect(issues(p)).toEqual([])
    const empty = start(strip(sample(0, en)))
    const fresh = rehearsal(p, empty)
    expect(fresh.action).toBe('start')
    expect(fresh.state).toEqual(start(strip(p)))
    expect(JSON.stringify(fresh.state)).not.toMatch(/"key"|"reason"|"topic"/)
    fresh.state.reply.answers[0] = [3]
    expect(rehearsal(p, fresh.state)).toEqual({ action: 'continue', state: fresh.state })
    const changed = structuredClone(p)
    changed.id = 'NEWVERSION001'
    expect(rehearsal(changed, fresh.state).action).toBe('replace')
    expect(fresh.state.reply.answers[0]).toEqual([3])
    empty.reply.flag = 2
    expect(rehearsal(p, empty).action).toBe('replace')
    expect(() => rehearsal({ ...p, author: '' }, empty)).toThrow()
  }
})

it('warns about copied guides and explicit answers in public fields without treating ordinary options as clues', async () => {
  const { sample, clues } = await import(model)
  for (const en of [false, true]) {
    for (const i of [0, 1, 2]) expect(clues(sample(i, en))).toEqual([])
    const p = sample(2, en)
    p.context += '\n' + p.items[2].reason
    p.items[0].stem += en ? ' Answer: B' : ' 正確答案：Ｂ'
    p.items[1].options[2] += en ? ' Correct answer: C.' : ' 答案是Ｃ。'
    expect(clues(p)).toEqual([-1, 0, 1])
    p.context = 'What is the answer? 答案是甚麼？'
    p.items[1].options[2] = 'No'
    expect(clues(p)).toEqual([0])
    p.figure = { caption: '答案：D' }
    expect(clues(p)).toEqual([-1, 0])
  }
})

it('constructs a single response for correction, omits all private marks, and counts pending and withdrawn items separately', async () => {
  const { initial, returnSheet, valid } = await import(model)
  const state = initial(2)
  const x = state.demo[0]
  x.comment = 'AUTHOR-ONLY'
  x.paper.author = 'WRITER-9'
  x.paper.items[0].reason = 'SECRET-KEY'
  x.paper.items[0].topic = 'PRIVATE-TOPIC'
  x.attempts[1].advice = 'ANOTHER-PUPIL'
  x.attempts[1].reply.answers[3] = 'ANOTHER-RESPONSE'
  x.attempts[0].reply.note = 'QUESTION-FOR-TEACHER'
  x.attempts[0].advice = 'Check the diagram.'
  expect(valid(state, 2)).toBe(true)
  const pending = returnSheet(x, 0)
  expect(pending).toMatchObject({ code: 'S01', total: 10, earned: null, pending: 1, advice: 'Check the diagram.' })
  expect(pending.items[3]).toMatchObject({ status: 'pending', score: null })
  expect(pending.items[0].response).toEqual(x.attempts[0].reply.answers[0])
  expect(JSON.stringify(pending)).not.toMatch(/WRITER-9|AUTHOR-ONLY|SECRET-KEY|PRIVATE-TOPIC|ANOTHER-|QUESTION-FOR-TEACHER|S02|"key"|"reason"|"rubric"/)
  x.attempts[0].scores[3] = 0
  expect(returnSheet(x, 0)).toMatchObject({ total: 10, earned: 6, pending: 0 })
  x.decisions = [{ k: 3, key: null, reason: 'DO-NOT-PRINT' }, { k: 0, key: [0], reason: 'NEW-KEY' }]
  const revised = returnSheet(x, 0)
  expect(revised).toMatchObject({ total: 6, earned: 4, pending: 0 })
  expect(revised.items[0]).toMatchObject({ score: 0, status: 'marked', response: [1] })
  expect(revised.items[3]).toMatchObject({ score: null, status: 'withdrawn' })
  expect(JSON.stringify(revised)).not.toMatch(/DO-NOT-PRINT|NEW-KEY/)
  x.decisions = x.paper.items.map((_: unknown, k: number) => ({ k, key: null, reason: 'Ambiguous' }))
  expect(returnSheet(x, 0)).toMatchObject({ total: 0, earned: null, pending: 0 })
  for (const index of [-1, 1.5, 6, NaN]) expect(() => returnSheet(x, index)).toThrow()
  x.attempts[0].advice = 'x'.repeat(241)
  expect(valid(state, 2)).toBe(false)
  x.attempts[0].advice = 12
  expect(valid(state, 2)).toBe(false)
})

it('keeps individual advice editable in the private workspace and out of exchange files and class CSVs', async () => {
  const { sample, start, strip, packet, collect, reportCSV, initial, valid, returnSheet } = await import(model)
  const p = sample(2)
  const a = start(strip(p)).reply
  a.code = 'S41'
  a.answers = [[0], [0, 2], 'I used the starting temperature.']
  const text = packet('answer', a)
  const state = initial(2)
  state.library = collect([], [text, packet('key', p)]).list
  const x = state.library[0]
  expect(valid(state, 2)).toBe(true)
  x.attempts[0].advice = 'Private coaching for this response'
  const reopened = JSON.parse(JSON.stringify(state))
  expect(valid(reopened, 2)).toBe(true)
  expect(returnSheet(reopened.library[0], 0).advice).toBe(x.attempts[0].advice)
  for (const data of [packet('key', p), packet('quiz', p), packet('answer', x.attempts[0].reply),
    ...['items', 'papers', 'students'].map(type => reportCSV(state.library, false, type))]) {
    expect(data).not.toContain(x.attempts[0].advice)
  }
  expect(collect(state.library, [text]).list).toEqual(state.library)
})
