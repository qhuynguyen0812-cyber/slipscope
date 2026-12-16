// One documented, public BSC transaction. No wallet, signer or arbitrary RPC input.
import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { decodeEventLog, parseAbi, toEventSelector } from 'viem'

export const reference = Object.freeze({
  chain: 56,
  block: 139495147,
  blockHash: '0x969f0e8ca8bb7eda14d4321f02b29dd11711781204c2855bb2c167409e32dee8',
  hash: '0x0cb123c957f36b007e1a463478121318cdb24868f76e55319cb3fc0d3bbd1d92',
  adapter: '0x96f77c57a9fd3c3bd9fa249ded3d81335bfd053b',
  finalIndex: 1067,
})
const sigs = [
  'event TransactionExecuted(bytes32 indexed transactionId)',
  'event ActionExecuted(bytes32 actionTreeRoot, bytes32[] nullifiers, bytes32[] consumedLogicRefs, bytes32[] commitments, bytes32[] createdLogicRefs)',
  'event ResourcePayload(bytes32 indexed tag, uint256 index, bytes blob)',
  'event DiscoveryPayload(bytes32 indexed tag, uint256 index, bytes blob)',
]
const abi = parseAbi(sigs)
const known = new Set(abi.map(toEventSelector))
const fail = (reason) => {
  throw Error(reason)
}
function matches(actual, expected, item) {
  if (typeof actual !== 'string' || actual.toLowerCase() !== expected) fail('Unexpected ' + item)
}
function quantity(s) {
  if (
    typeof s !== 'string' ||
    !/^0x(?:0|[1-9a-f][0-9a-f]*)$/i.test(s) ||
    !Number.isSafeInteger(Number(s))
  )
    fail('Invalid RPC quantity')
  return Number(s)
}

// Return public counts only. Raw payloads and outer transaction addresses stay out of the app.
export function inspect(chainId, tx) {
  if (quantity(chainId) !== reference.chain) fail('Wrong chain')
  if (!tx || tx.status !== '0x1') fail('Missing or failed transaction')
  matches(tx.transactionHash, reference.hash, 'transaction')
  matches(tx.blockHash, reference.blockHash, 'block hash')
  matches(tx.to, reference.adapter, 'adapter')
  if (quantity(tx.blockNumber) !== reference.block || !Array.isArray(tx.logs) || tx.logs.length !== 9)
    fail('Unexpected receipt')
  const steps = []
  const tags = { ResourcePayload: [], DiscoveryPayload: [] }
  let consumed, created, commitments
  for (const [index, log] of tx.logs.entries()) {
    if (log.removed !== false) fail('Removed or missing log status')
    matches(log.address, reference.adapter, 'emitter')
    matches(log.transactionHash, reference.hash, 'log transaction')
    matches(log.blockHash, reference.blockHash, 'log block')
    if (quantity(log.blockNumber) !== reference.block) fail('Unexpected log height')
    const position = quantity(log.logIndex)
    if (position !== reference.finalIndex - 8 + index) fail('Unexpected log order')
    const selector = log.topics[0]
    if (!known.has(selector)) {
      // One additional event is deliberately left uninterpreted.
      if (
        position !== 1066 ||
        selector !== '0x0a2dc548ed950accb40d5d78541f3954c5e182a8ecf19e581a4f2263f61f59d2'
      )
        fail('Unknown event')
      steps.push({ position, event: 'Other' })
      continue
    }
    const { eventName: event, args } = decodeEventLog({
      abi,
      data: log.data,
      topics: log.topics,
      strict: true,
    })
    if (index < 6 && event !== (index % 2 ? 'DiscoveryPayload' : 'ResourcePayload'))
      fail('Unexpected payload')
    if (index === 6 && event !== 'ActionExecuted') fail('Expected action')
    if (index === 7 || (index === 8 && event !== 'TransactionExecuted')) fail('Unexpected last events')
    if (Object.hasOwn(tags, event)) {
      if (args.blob === '0x') fail('Empty payload')
      tags[event].push(args.tag)
    } else if (event === 'ActionExecuted') {
      consumed = args.nullifiers.length
      commitments = args.commitments
      created = commitments.length
      if (consumed !== args.consumedLogicRefs.length || created !== args.createdLogicRefs.length)
        fail('Mismatched tags')
    }
    steps.push({ position, event })
  }
  for (const values of Object.values(tags)) {
    if (
      !isDeepStrictEqual(values.toSorted(), commitments.toSorted()) ||
      new Set(values).size !== created
    )
      fail('Unpaired payload')
  }
  return {
    ...reference,
    steps,
    consumed,
    created,
    resources: tags.ResourcePayload.length,
    discoveries: tags.DiscoveryPayload.length,
  }
}

// Pin the complete event material as well as checking the aggregate counts.
// A different provider response must not silently replace the teaching record.
export function checkPinned(chainId, tx) {
  const result = inspect(chainId, tx)
  const projection = tx.logs.map(({ logIndex, topics, data }) => [logIndex, topics, data])
  const digest = createHash('sha256').update(JSON.stringify(projection)).digest('hex')
  if (digest !== '0366df813980e09cf76e87b803a78b1c2c48bd102dd8cb11d4504c7c0cd89f27')
    fail('Event digest mismatch')
  return result
}

export async function query(api, send = fetch) {
  async function read(method, params) {
    const response = await send(api, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(14000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    })
    if (!response.ok) fail('RPC HTTP ' + response.status)
    const obj = await response.json()
    if (obj.error || obj.id !== 1 || obj.jsonrpc !== '2.0') fail('RPC response unavailable')
    return obj.result
  }
  const chain = await read('eth_chainId', [])
  if (quantity(chain) !== 56) fail('Wrong chain')
  return checkPinned(chain, await read('eth_getTransactionReceipt', [reference.hash]))
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const result = await query('https://bsc-dataseed.bnbchain.org/')
    const expected = JSON.parse(
      readFileSync(new URL('../src/public-counts.json', import.meta.url), 'utf8'),
    )
    if (!isDeepStrictEqual(expected, result)) fail('Local public counts differ from RPC')
    console.log('BSC public counts reproduced', JSON.stringify(result, null, 2))
  } catch (e) {
    console.error('No verification result.', e.message)
    process.exitCode = 1
  }
}
