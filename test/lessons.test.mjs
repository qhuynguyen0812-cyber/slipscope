import test from 'node:test'
import assert from 'node:assert/strict'
import { encodePayAddress, decodePayAddress } from '@anomaorg/anoma-app-sdk'
import { initial, fields, project, answerFor, questions } from '../src/policy.mjs'
import { quiz, scenes } from '../src/lessons.mjs'
import { compare, changedParts, training } from '../src/compare.mjs'

const { trusted, replaced, damaged } = training
const examples = [
  ['inside', {}, [null, null, null, null]],
  ['deposit', { leg: 'deposit' }, ['0x71…D2', null, '48.00', 'USDT']],
  ['withdraw', { leg: 'withdraw' }, [null, '0x34…9E', '48.00', 'USDT']],
  ['service', { view: 'service' }, ['senderRef', 'recipientRef', '48.00', 'USDT']],
  ['image', { view: 'chat' }, ['club', 'Mai', '48.00', 'USDT']],
  ['note', { view: 'chat', channel: 'note' }, [null, null, null, null]],
]
for (const [name, changes, expected] of examples) {
  test('disclosure for ' + name, () => {
    const got = project({ ...initial, ...changes })
    assert.deepEqual(
      fields.map((key) => got.values[key]),
      expected,
    )
    assert.equal(got.shown, expected.filter(Boolean).length)
    assert.equal(got.scene, name)
    assert.equal(scenes[name].length, 2)
    assert.ok(scenes[name].every((locale) => locale.length === 2 && locale.every((s) => s.length > 4)))
    assert.ok(Object.isFrozen(got.values))
  })
}
test('sharing does not change public data', () => {
  for (const leg of ['inside', 'deposit', 'withdraw'])
    assert.deepEqual(
      project({ ...initial, leg, channel: 'image' }),
      project({ ...initial, leg, channel: 'note' }),
    )
})
test('no invalid viewer, channel, step or unsupported combination', () => {
  for (const bad of [
    { view: 'all' },
    { channel: '' },
    { leg: null },
    { leg: 'withdraw', view: 'service' },
    { leg: 'deposit', view: 'chat' },
  ])
    assert.throws(() => project({ ...initial, ...bad }), RangeError)
})
test('each bilingual question has three choices, one answer and feedback', () => {
  assert.equal(questions.length, 4)
  for (const [index, q] of questions.entries()) {
    assert.equal(quiz[q.id].length, 2)
    for (const [prompt, answers, feedback] of quiz[q.id]) {
      assert.ok(prompt.length && feedback.length)
      assert.equal(new Set(answers).size, 3)
    }
    assert.deepEqual(
      [0, 1, 2].filter((n) => answerFor(index, n)),
      [q.correct],
    )
  }
})
test('reject invalid guesses', () => {
  for (const [i, j] of [
    [0, 3],
    [-1, 1],
    [4, 0],
    [1.5, 1],
    [1, '1'],
    [0, null],
  ])
    assert.throws(() => answerFor(i, j), RangeError)
})
test('format and equality are independent', () => {
  assert.equal(compare(trusted, trusted), 'same')
  assert.equal(compare(trusted, replaced), 'different')
  assert.equal(compare(replaced, trusted), 'different')
  assert.equal(compare(trusted, damaged), 'badCopy')
  assert.equal(compare(damaged, trusted), 'badReference')
  assert.equal(compare(damaged, damaged), 'badReference')
  assert.equal(compare('', trusted), 'empty')
  assert.equal(compare(trusted, ''), 'empty')
})
test('similar prefixes and valid CRCs still differ', () => {
  assert.equal(trusted.slice(0, 80), replaced.slice(0, 80))
  assert.deepEqual(changedParts(trusted, replaced), [3])
  assert.deepEqual(changedParts(trusted, trusted), [])
  assert.deepEqual(changedParts(trusted, damaged), [])
  assert.throws(() => decodePayAddress(damaged))
})
test('identify each independently changed component without displaying bytes', () => {
  const labels = [
    'authorityPublicKey',
    'discoveryPublicKey',
    'encryptionPublicKey',
    'nullifierKeyCommitment',
  ]
  const one = decodePayAddress(trusted)
  for (const [i, label] of labels.entries()) {
    const data = decodePayAddress(trusted)
    data[label][21] ^= 1
    const another = encodePayAddress(data)
    assert.equal(compare(trusted, another), 'different')
    assert.deepEqual(changedParts(trusted, another), [i])
    one[label][20] ^= 1
  }
  assert.deepEqual(changedParts(trusted, encodePayAddress(one)), [0, 1, 2, 3])
})
test('reject whitespace, invisible separators, non-canonical input and malformed values', () => {
  for (const input of [
    1,
    null,
    {},
    [],
    false,
    'x',
    '1'.repeat(135),
    'A'.repeat(200000),
    ' ' + trusted,
    trusted + ' ',
    trusted + '\n',
    trusted + '\u200b',
    trusted.slice(1),
    '1' + trusted,
    '0' + trusted.slice(1),
    'I' + trusted.slice(1),
    '<span>' + trusted.slice(6),
  ]) {
    assert.equal(compare(input, trusted), 'badReference')
    assert.equal(compare(trusted, input), 'badCopy')
  }
})
test('every single-character substitution of this fixture fails its checksum or length check', () => {
  for (let i = 0; i < trusted.length; i++) {
    const input = trusted.slice(0, i) + (trusted[i] === '2' ? '3' : '2') + trusted.slice(i + 1)
    assert.equal(compare(trusted, input), 'badCopy')
  }
})
