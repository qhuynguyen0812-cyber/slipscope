import test from 'node:test'
import assert from 'node:assert/strict'
import { blankReply, chooseReply, outcome, draftReply } from '../src/reply.mjs'
import { replyDesk } from '../src/reply-desk.mjs'

const stages = ['requested','review','processed']
const member = { audience: 'member', check: 'verified' }
const group = { audience: 'group', check: 'batch' }

test('no usable text unless ledger, audience and the right kind of confirmation agree', () => {
  let valid = 0
  const views = new Set()
  for (const stage of ['', 'unchecked', ...stages, 'unknown', 'constructor'])
    for (const audience of ['', 'member', 'group', 'none', '__proto__'])
      for (const check of ['', 'verified','batch','unknown','unsure','identifiable','other'])
        for (const language of [0,1]) {
          const state = { stage, audience, check }
          const decision = outcome(state)
          const allowed = stages.includes(stage) && (
            (audience === 'group' && check === 'batch') || (audience === 'member' && check === 'verified'))
          const draft = draftReply(state,language)
          const view = replyDesk(state,language)
          assert.doesNotMatch(view, /undefined|NaN|__proto__|constructor/)
          assert.equal(view.includes('id="reply-select"'),allowed)
          assert.equal(view.includes('id="reply-note"'),allowed)
          assert.equal(view.includes('id="rp-instead"'),decision === 'narrow')
          if (!allowed) {
            assert.equal(draft,null)
            continue
          }
          assert.equal(decision, audience === 'member' ? 'private' : 'group')
          assert.ok(view.includes('>' + draft + '</blockquote>'))
          assert.doesNotMatch(draft,/Mai|[0-9]|USDT|Anoma|BSC|https?|in ảnh|printing|club|@|photo|0x/i)
          views.add(draft)
          valid++
        }
  assert.equal(valid,12)
  assert.equal(views.size,12)
})

test('confirmed contact, same-stage batch, and a reason to share are independent', () => {
  assert.equal(outcome(blankReply()),'chooseStage')
  assert.equal(outcome({ ...group, stage:'unchecked' }),'ledger')
  assert.equal(outcome({ stage:'review' }),'chooseAudience')
  assert.equal(outcome({ stage:'review', audience:'none', check:'verified' }),'hold')
  assert.equal(outcome({ stage:'review', audience:'member', check:'unknown' }),'contact')
  for (const check of ['identifiable','unsure'])
    assert.equal(outcome({ stage:'review', audience:'group', check }),'narrow')
})

test('a changed ledger entry or audience invalidates all earlier confirmations', () => {
  for (const status of stages)
    for (const reference of [member,group]) {
      const origin = Object.freeze({ ...reference, stage:status })
      for (const stage of ['unchecked',...stages.filter(x=>x!==status)]) {
        const changed = chooseReply(origin,'stage',stage)
        assert.equal(changed.check,'')
        if (stage === 'unchecked') assert.equal(changed.audience,'')
        assert.equal(draftReply(changed,0),null)
        assert.equal(draftReply(chooseReply(changed,'stage',status),1),null)
      }
      for (const audience of ['member','group','none'].filter(x=>x!==reference.audience)) {
        const changed = chooseReply(origin,'audience',audience)
        assert.equal(changed.check,'')
        assert.equal(draftReply(changed,1),null)
        assert.equal(draftReply(chooseReply(changed,'audience',reference.audience),0),null)
      }
      assert.equal(chooseReply(origin,'stage',status),origin)
      assert.deepEqual(chooseReply(origin,'reset'),blankReply())
    }
})

test('a private fallback requires its own verification', () => {
  const start = blankReply()
  const picked = chooseReply(chooseReply(start,'stage','review'),'audience','group')
  for (const choice of ['identifiable','unsure']) {
    const narrowed = chooseReply(picked,'check',choice)
    const next = chooseReply(narrowed,'audience','member')
    assert.equal(outcome(next),'confirm')
    assert.equal(draftReply(next,0),null)
    assert.throws(() => chooseReply(next,'check','batch'),RangeError)
    assert.equal(outcome(chooseReply(next,'check','verified')),'private')
  }
  assert.deepEqual(start,blankReply())
})

test('received, in review and processed do not imply that funds arrived', () => {
  for (const reference of [member,group]) {
    for (const stage of stages) {
      const state = { ...reference, stage }
      const text = [draftReply(state,0),draftReply(state,1)]
      if (stage !== 'processed') assert.doesNotMatch(text.join(' '), /processed|đã xử lý|đã chuyển|đã nhận tiền|paid/i)
      else {
        assert.match(text[0],/confirm/i)
        assert.match(text[1],/xác nhận/i)
      }
      if (stage === 'review') {
        assert.match(text[0],/under review/i)
        assert.match(text[1],/đang xét/i)
      }
    }
  }
})

test('invalid choices fail closed and unrelated text never enters the draft', () => {
  const state = { stage: 'review', ...group }
  for (const [field,value] of [['check','verified'],['stage','done'],['audience','all'],['constructor','x']])
    assert.throws(() => chooseReply(state,field,value),RangeError)
  assert.throws(() => draftReply(state,2),RangeError)
  assert.equal(draftReply({ ...state, notes:'canary' },0),draftReply(state,0))
  assert.doesNotMatch(replyDesk({ ...state, address:'canary' },1),/canary|<input|<textarea|<form/i)
})
