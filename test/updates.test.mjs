import test from 'node:test'
import assert from 'node:assert/strict'
import { updates } from '../src/lessons.mjs'
test('the three status templates have stable, distinct translations', () => {
  assert.deepEqual(Object.keys(updates), ['requested', 'review', 'processed'])
  assert.ok(Object.isFrozen(updates))
  for (const pair of Object.values(updates)) {
    assert.equal(pair.length, 2)
    assert.ok(Object.isFrozen(pair))
  }
  assert.equal(new Set(Object.values(updates).flat()).size, 6)
})
for (const [stage, pair] of Object.entries(updates)) {
  test(stage + ' omits names, amounts, tokens, links and addresses in both languages', () => {
    for (const line of pair) {
      assert.doesNotMatch(line, /Mai|photo club|nhiếp ảnh|USDT|https?|@|[0-9<>]/iu)
      assert.match(line, /private|riêng/u)
      assert.ok(line.length < 120)
    }
  })
}
