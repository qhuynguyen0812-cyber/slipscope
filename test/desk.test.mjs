import test from 'node:test'
import assert from 'node:assert/strict'
import { start, change, contextLab } from '../src/desk.mjs'
import { examine } from '../src/context.mjs'

test('changing the week keeps the wording and invalidates the previous verdict', () => {
  for (let mask = 0; mask < 8; mask++) {
    const source = { ...start(), mask }
    const a = change(source, 'group')
    const b = change(a, 'switch')
    assert.equal(b.mask, mask)
    assert.equal(b.room, 1)
    assert.equal(b.answer, null)
    assert.equal(b.compared, true)
    assert.equal(change(b, 'switch').room, 0)
    for (const lang of [0, 1]) {
      const draft = state => contextLab(state, lang).match(/id="draft-copy">([^<]+)</)[1]
      assert.equal(draft(a), draft(b))
      assert.ok(!contextLab(a, lang).includes('id="same-words"'))
      const pair = contextLab(b, lang).split('id="same-words">')[1].split('</div>')[0]
      assert.deepEqual([...pair.matchAll(/(\d)\/8/g)].map(m => Number(m[1])),
        [examine(0, mask).count, examine(1, mask).count])
    }
  }
})

test('first answers for A and B are independent and survive edits and corrections', () => {
  const initial = start()
  const first = change(initial, 'group')
  const fixed = ['2', '1', 'group'].reduce(change, first)
  const b = ['switch', 'group', 'private'].reduce(change, fixed)
  assert.equal(fixed.answer.correct, true)
  assert.equal(b.answer.correct, true)
  assert.deepEqual(b.first.map(a => [a.mask, a.privateReply, a.count, a.correct]),
    [[7, false, 1, false], [1, false, 1, false]])
  assert.deepEqual(first.first, [first.answer, null])
  assert.deepEqual(initial, start())
  const reset = change(b, 'restart')
  assert.deepEqual(reset, initial)
  assert.notEqual(reset.first, initial.first)
})

test('reversing the week order and changing a clue leave first choices intact', () => {
  const b = ['switch', 'private', '2', '1'].reduce(change, start())
  assert.deepEqual(b.first.map(a => a?.correct), [undefined, true])
  assert.equal(b.answer, null)
  const a = ['switch', 'group', '0'].reduce(change, b)
  assert.deepEqual(a.first.map(x => x.correct), [true, true])
  assert.equal(a.answer, null)
  assert.equal(change(a, 'unrecognised'), a)
})

test('every channel and clue set has a complete verdict in each language', () => {
  for (const room of [0, 1]) {
    for (let mask = 0; mask < 8; mask++) {
      for (const choice of ['group', 'private']) {
        const state = change({ ...start(), room, mask, compared: true }, choice)
        const outputs = [0, 1].map(lang => contextLab(state, lang))
        for (const html of outputs) {
          assert.doesNotMatch(html, /\b(undefined|null|NaN)\b/)
          assert.match(html, /id="decision"[^>]+>\s*<strong>[^<]+<\/strong>\s*<p>[^<]+<\/p>/)
        }
        const titles = outputs.map(html => html.split('id="decision"')[1].split('<strong>')[1].split('</strong>')[0])
        assert.notEqual(titles[0], titles[1])
      }
    }
  }
})
