import test from 'node:test'
import assert from 'node:assert/strict'
import { sheets, examine, decide } from '../src/context.mjs'

test('balanced sheet halves the number of matches for each clue', () => {
  assert.deepEqual(Array.from({length:8}, (_,m) => examine(0,m).count), [8,4,4,2,4,2,2,1])
  assert.deepEqual(examine(0,7).fits, [true,false,false,false,false,false,false,false])
})
test('the two sheets give different results for identical wording', () => {
  assert.equal(examine(0,1).count,4)
  assert.equal(examine(1,1).count,1)
  assert.deepEqual(examine(1,1).fits, [false,false,false,false,false,true,false,false])
})
test('every subset and channel agree with an independent per-field check', () => {
  for (const [i,rows] of sheets.entries()) {
    const useful = []
    for (let m=0;m<8;m++) {
      const fit = rows.map(([p,d,h]) => Boolean((m%2===0||p) && (m%4<2||d) && (m<4||h)))
      const x = examine(i,m)
      assert.deepEqual(x.fits, fit)
      assert.equal(x.count, fit.filter(Boolean).length)
      if (m%2 && x.count>1) useful.push(m)
      assert.equal(decide(i,m,false).correct, i===0 && m===1)
      assert.equal(decide(i,m,true).correct, i===1)
      for(let bit=1;bit<=4;bit*=2) assert.ok(examine(i,m|bit).count<=x.count)
    }
    assert.deepEqual(useful,i===0?[1,3,5]:[])
  }
})
test('feedback separates a missing category from an unnecessary time and a unique match', () => {
  for (const m of [0,2,4,6]) assert.equal(examine(0,m).feedback, 'missing')
  for (const m of [3,5]) assert.equal(examine(0,m).feedback, 'extra')
  assert.equal(examine(0,7).feedback,'unique')
  assert.equal(examine(0,1).feedback,'enough')
})
test('a single category match persists when an observer knows additional facts', () => {
  for (const m of [1,3,5,7]) assert.equal(examine(1,m).count,1)
  for (let m=0;m<8;m++) assert.equal(examine(1,m).feedback,'private')
})
test('unsupported selections never silently use an empty list', () => {
  for (const x of [-1,1.5,8,NaN,undefined,true,'1',null]) assert.throws(()=>examine(0,x),RangeError)
  for (const x of [-1,2,0.1,'0','map']) assert.throws(()=>examine(x,0),RangeError)
  assert.throws(()=>decide(0,1,0),TypeError)
  assert.throws(()=>{sheets[0][0][0]=0},TypeError)
})
