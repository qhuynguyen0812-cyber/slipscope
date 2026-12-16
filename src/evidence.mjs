// Public aggregate only. Never import the club scenario into this module.
import evidence from './public-counts.json' with { type: 'json' }
export const explorer =
  'https://explorer.anoma.net/transactions/' +
  evidence.chain +
  '_' +
  evidence.hash +
  '_' +
  evidence.finalIndex
export const bscscan = 'https://bscscan.com/tx/' + evidence.hash + '#eventlog'
export const receipt = Object.freeze(evidence)
export const docs = 'https://docs.anoma.net/'
export const repository = 'https://github.com/qhuynguyen0812-cyber/slipscope'
export const adapter = 'https://github.com/anoma/pa-evm/tree/9d8c2169dcf93254dfe177232a52ff3ef4cf40c1'
