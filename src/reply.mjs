// A decision aid. No free text, ledger data, chat identifiers or wallet access.
// All answers are local assertions. They never establish that a payment happened.
export const stages = Object.freeze(['unchecked', 'requested', 'review', 'processed'])
export const audiences = Object.freeze(['member', 'group', 'none'])
export const checks = Object.freeze({
  member: Object.freeze(['verified', 'unknown']),
  group: Object.freeze(['batch', 'identifiable', 'unsure']),
  none: Object.freeze([]),
})

export function blankReply() {
  return { stage: '', audience: '', check: '' }
}

export function chooseReply(previous, field, value) {
  if (field === 'reset') return blankReply()
  const options = field === 'stage' ? stages : field === 'audience' ? audiences
    : field === 'check' ? checks[previous.audience] : null
  if (!Array.isArray(options) || !options.includes(value)) throw new RangeError('Invalid reply option')
  if (previous[field] === value) return previous
  if (field === 'check') return { ...previous, check: value }
  if (field === 'stage' && value === 'unchecked') return { ...blankReply(), stage: value }
  // A contact or batch confirmation belongs to one audience and one ledger stage.
  return { ...previous, [field]: value, check: '' }
}

export function outcome({ stage, audience, check }) {
  if (!stages.includes(stage)) return 'chooseStage'
  if (stage === 'unchecked') return 'ledger'
  if (!audiences.includes(audience)) return 'chooseAudience'
  if (audience === 'none') return 'hold'
  if (!checks[audience].includes(check)) return 'confirm'
  if (audience === 'member') return check === 'verified' ? 'private' : 'contact'
  return check === 'batch' ? 'group' : 'narrow'
}

const lines = {
  private: {
    requested: ['We received your reimbursement request. We’ll follow up here.', 'Bên mình đã nhận đề nghị hoàn tiền của bạn và sẽ phản hồi tại đây.'],
    review: ['Your reimbursement request is under review. We’ll follow up here.', 'Bên mình đang xét đề nghị hoàn tiền của bạn và sẽ phản hồi tại đây.'],
    processed: ['We processed your reimbursement. Please confirm here once you receive it.', 'Bên mình đã xử lý khoản hoàn. Khi nhận được tiền, bạn xác nhận tại đây nhé.'],
  },
  group: {
    requested: ['We received this batch of reimbursement requests. We’ll follow up individually.', 'Đã nhận các đề nghị hoàn tiền đợt này. Nhóm phụ trách sẽ phản hồi riêng.'],
    review: ['This batch of reimbursement requests is under review. We’ll follow up individually.', 'Nhóm phụ trách đang xét các đề nghị hoàn tiền đợt này và sẽ phản hồi riêng.'],
    processed: ['We processed this batch of reimbursements. Please confirm receipt privately.', 'Nhóm phụ trách đã xử lý các khoản hoàn đợt này. Vui lòng xác nhận riêng khi nhận được tiền.'],
  },
}

export function draftReply(state, language) {
  if (language !== 0 && language !== 1) throw new RangeError('Choose a supported language')
  const route = outcome(state)
  return route === 'private' || route === 'group' ? lines[route][state.stage][language] : null
}
