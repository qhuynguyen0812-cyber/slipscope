import test from 'node:test'
import assert from 'node:assert/strict'
import { encodeAbiParameters as encode, parseAbiParameters as types, toEventSelector } from 'viem'
import { reference, inspect, query, checkPinned } from '../tools/replay.mjs'
import { receipt, explorer, bscscan } from '../src/evidence.mjs'

const word = (n) => '0x' + n.toString(16).padStart(64, '0')
const hex = (n) => '0x' + n.toString(16)
const payload = (event, k) => ({
  topics: [toEventSelector(event + '(bytes32,uint256,bytes)'), word(k)],
  data: encode(types('uint256,bytes'), [0n, '0xab']),
})
const action = (n = 11) => ({
  topics: [toEventSelector('ActionExecuted(bytes32,bytes32[],bytes32[],bytes32[],bytes32[])')],
  data: encode(types('bytes32,bytes32[],bytes32[],bytes32[],bytes32[]'), [
    word(9),
    Array.from({ length: n }, (_, i) => word(i + 10)),
    Array(11).fill(word(1)),
    [1, 2, 3].map(word),
    Array(3).fill(word(5)),
  ]),
})
function fake() {
  const base = {
    transactionHash: reference.hash,
    blockHash: reference.blockHash,
    blockNumber: hex(reference.block),
  }
  const logs = [
    ...[1, 2, 3].flatMap((k) => ['ResourcePayload', 'DiscoveryPayload'].map((e) => payload(e, k))),
    action(),
    { topics: ['0x0a2dc548ed950accb40d5d78541f3954c5e182a8ecf19e581a4f2263f61f59d2'], data: word(8) },
    { topics: [toEventSelector('TransactionExecuted(bytes32)'), word(9)], data: '0x' },
  ]
  return {
    ...base,
    status: '0x1',
    to: reference.adapter,
    logs: logs.map((log, i) => ({
      ...base,
      removed: false,
      logIndex: hex(1059 + i),
      address: reference.adapter,
      ...log,
    })),
  }
}
test('synthetic ABI fixture reproduces counts, without carrying through any payloads', () => {
  const result = inspect('0x38', fake())
  assert.deepEqual(result, receipt)
  assert.equal(result.steps.length, 9)
  assert.equal(result.consumed, 11)
  assert.equal(result.created, 3)
  assert.equal(result.steps[7].event, 'Other')
  assert.ok(!('logs' in result))
  assert.ok(explorer.endsWith('56_' + reference.hash + '_1067'))
  assert.ok(bscscan.includes(reference.hash))
})
test('matching counts cannot pass as the pinned public event material', () => {
  assert.throws(() => checkPinned('0x38', fake()), /digest/)
})
test('reject wrong or malformed chain', () => {
  for (const chain of ['0x1', '0x038', '0x', '0x38 ', '56', 56, ['0x38'], undefined])
    assert.throws(() => inspect(chain, fake()))
})
for (const [label, mutate] of [
  ['failed', (r) => (r.status = '0x0')],
  ['transaction', (r) => (r.transactionHash = word(1))],
  ['height', (r) => (r.blockNumber = '0x1')],
  ['block', (r) => (r.blockHash = word(2))],
  ['adapter', (r) => (r.to = '0x')],
  ['missing logs', (r) => r.logs.pop()],
  ['log from other emitter', (r) => (r.logs[4].address = '0x')],
  ['removed log', (r) => (r.logs[0].removed = true)],
  ['unconfirmed log', (r) => delete r.logs[2].removed],
  ['misordered', (r) => r.logs.reverse()],
  ['mixed receipt', (r) => (r.logs[0].transactionHash = word(2))],
  ['other log height', (r) => (r.logs[0].blockNumber = '0x1')],
  ['malformed quantity', (r) => (r.logs[0].logIndex = '0x0423')],
  ['unknown event', (r) => (r.logs[0].topics[0] = word(9))],
  ['wrong event at 1066', (r) => (r.logs[7].topics[0] = word(9))],
  ['unmatched tag', (r) => (r.logs[0].topics[1] = word(4))],
  ['duplicate tag', (r) => (r.logs[1].topics[1] = word(3))],
  ['different payload kind', (r) => Object.assign(r.logs[2], payload('DiscoveryPayload', 2))],
  ['empty blob', (r) => (r.logs[1].data = encode(types('uint256,bytes'), [0n, '0x']))],
  ['unpaired refs', (r) => Object.assign(r.logs[6], action(10))],
  ['missing final event', (r) => Object.assign(r.logs[8], action())],
]) {
  test('reject ' + label, () => {
    const tx = fake()
    mutate(tx)
    assert.throws(() => inspect('0x38', tx))
  })
}
const reply = (result, more = {}) => ({
  ok: true,
  json: async () => ({ id: 1, jsonrpc: '2.0', result, ...more }),
})
test('reject HTTP errors, RPC errors, mismatched ids, unavailable data and wrong networks', async () => {
  for (const first of [
    { ok: false, status: 429 },
    reply(null, { error: { code: -1 } }),
    reply('0x38', { id: 2 }),
    reply('0x38', { jsonrpc: '1.0' }),
    reply('0x1'),
    reply(null),
  ]) {
    let calls = 0
    await assert.rejects(
      query('mock', async () => {
        calls++
        return first
      }),
    )
    assert.equal(calls, 1)
  }
  await assert.rejects(
    query('mock', async () => {
      throw Error('offline')
    }),
    /offline/,
  )
})
test('only read chain id and the fixed public receipt, never follow redirects', async () => {
  const seen = []
  await assert.rejects(
    query('mock', async (url, opts) => {
      assert.equal(url, 'mock')
      assert.equal(opts.redirect, 'error')
      assert.equal(opts.method, 'POST')
      const { method, params } = JSON.parse(opts.body)
      seen.push([method, params])
      return seen.length === 1 ? reply('0x38') : reply(fake())
    }),
    /digest/,
  )
  assert.deepEqual(seen, [
    ['eth_chainId', []],
    ['eth_getTransactionReceipt', [reference.hash]],
  ])
})
