import { decodePayAddress, encodePayAddress } from '@anomaorg/anoma-app-sdk'

const alphabet = /^[1-9A-HJ-NP-Za-km-z]+$/
function parse(s) {
  if (typeof s !== 'string' || s.length > 192 || s.length < 135 || !alphabet.test(s)) return false
  try {
    return encodePayAddress(decodePayAddress(s)) === s
  } catch {
    return false
  }
}

// A format check cannot identify the owner. Never echo an input in a result.
export function compare(known, incoming) {
  if (known === '' || incoming === '') return 'empty'
  if (!parse(known)) return 'badReference'
  if (!parse(incoming)) return 'badCopy'
  return known === incoming ? 'same' : 'different'
}

// Synthetic, deliberately unusable fixtures. 0xff in place of compressed point
// prefixes makes them unsuitable for payments. Only the wire format is exercised.
function example(variant) {
  const field = (length, byte) => new Uint8Array(length).fill(byte)
  return encodePayAddress({
    authorityPublicKey: field(33, 255),
    discoveryPublicKey: field(33, 254),
    encryptionPublicKey: field(33, 253),
    nullifierKeyCommitment: field(32, variant),
  })
}
const trusted = example(7)
const replaced = example(8)
const damaged = trusted.slice(0, -1) + (trusted.endsWith('5') ? '4' : '5')
export const training = Object.freeze({ trusted, replaced, damaged })

// Surface a component name only, never a key, its fingerprint or input text.
export function changedParts(known, incoming) {
  if (compare(known, incoming) !== 'different') return []
  const a = decodePayAddress(known),
    b = decodePayAddress(incoming)
  const keys = [
    'authorityPublicKey',
    'discoveryPublicKey',
    'encryptionPublicKey',
    'nullifierKeyCommitment',
  ]
  return keys.flatMap((key, i) => (a[key].some((n, j) => n !== b[key][j]) ? [i] : []))
}
