// A teaching model, not an inference about a real user, balance or transfer.
// The three examples are independent. The label "sender" denotes the funding
// wallet on entry and the label "recipient" the destination wallet on exit.
export const fields = Object.freeze(['sender', 'recipient', 'amount', 'asset'])
export const views = Object.freeze(['public', 'service', 'chat'])
export const legs = Object.freeze(['deposit', 'inside', 'withdraw'])
export const channels = Object.freeze(['image', 'note'])
export const initial = Object.freeze({ view: 'public', leg: 'inside', channel: 'image' })

export function project({ view, leg, channel }) {
  if (!views.includes(view) || !legs.includes(leg) || !channels.includes(channel))
    throw RangeError('Unknown selection')
  if (view !== 'public' && leg !== 'inside')
    throw RangeError('The other audiences concern the private send only')
  const result = { sender: null, recipient: null, amount: null, asset: null }
  const value = { amount: '48.00', asset: 'USDT' }
  if (leg === 'deposit') Object.assign(result, { sender: '0x71…D2' }, value)
  if (leg === 'withdraw') Object.assign(result, { recipient: '0x34…9E' }, value)
  if (view === 'service')
    Object.assign(result, { sender: 'senderRef', recipient: 'recipientRef' }, value)
  if (view === 'chat' && channel === 'image')
    Object.assign(result, { sender: 'club', recipient: 'Mai' }, value)
  return Object.freeze({
    values: Object.freeze(result),
    shown: fields.filter((key) => result[key] !== null).length,
    scene: view === 'public' ? leg : view === 'service' ? 'service' : channel,
  })
}
export const questions = Object.freeze(
  [
    { id: 'audience', correct: 1, route: 'learn', view: 'service' },
    { id: 'group', correct: 2, route: 'learn', view: 'chat' },
    { id: 'check', correct: 0, route: 'check' },
    { id: 'activity', correct: 2, route: 'chain' },
  ].map(Object.freeze),
)
export function answerFor(index, selection) {
  if (!Number.isInteger(index) || !questions[index] || ![0, 1, 2].includes(selection))
    throw RangeError('Invalid choice')
  return selection === questions[index].correct
}
