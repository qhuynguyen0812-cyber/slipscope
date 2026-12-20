// Fictional lists known to the club. No link to a transaction or an address.
// Each row is [printing, Tuesday, evening]. Day and time refer to the request.
export const sheets = Object.freeze([
  [[1,1,1],[0,1,0],[1,0,1],[0,0,0],[1,0,0],[0,1,1],[1,1,0],[0,0,1]],
  [[0,1,0],[0,1,1],[0,0,1],[0,0,0],[0,1,1],[1,1,1],[0,0,1],[0,0,0]],
].map(rows => Object.freeze(rows.map(row => Object.freeze(row)))))

export function examine(room, mask) {
  if (!Number.isInteger(room) || !sheets[room] || !Number.isInteger(mask) || mask < 0 || mask > 7)
    throw new RangeError('Choose one sheet and up to three clues')
  const rows = sheets[room]
  const fits = rows.map(row => row.every((value, i) => !(mask & (1 << i)) || Boolean(value)))
  const count = fits.filter(Boolean).length
  const printing = rows.filter(row => row[0]).length
  // Local exercise goal: answer a printing-specific question with the fewest clues.
  // More than one matching row is never a guarantee of anonymity.
  const feedback = printing === 1 ? 'private' : !(mask & 1) ? 'missing'
    : count === 1 ? 'unique' : mask === 1 ? 'enough' : 'extra'
  return { fits, count, printing, feedback }
}

export function decide(room, mask, privateReply) {
  if (typeof privateReply !== 'boolean') throw new TypeError('Choose a channel')
  const result = examine(room, mask)
  return {
    ...result, room, mask, privateReply,
    correct: result.feedback === (privateReply ? 'private' : 'enough'),
  }
}
