// Run: node scripts/check-shifts.ts
import assert from 'node:assert/strict'
Object.assign(globalThis, { localStorage: { getItem: () => null, setItem: () => {} } })
const st = await import('../src/store.ts')
const now = () => st.update(() => {}) // a no-op change returns the current state

// Giving back a replacement leaves Omer's cancelled shift exactly as it was.
const omer = structuredClone(st.findShift(now(), 'teens-15'))
assert.equal(omer.status, 'cancelled')
st.update((d) => {
  const x = st.findShift(d, 'teens-15')
  Object.assign(x, { before: { person: x.person, status: x.status, cancelledAt: x.cancelledAt }, replacing: x.person, person: 'ענבל', status: 'confirmed' })
  delete x.cancelledAt
})
// Both of Inbal's shifts show, the closest first.
assert.deepEqual(st.inbalUpcoming(now()).map((s) => s.id), ['teens-15', 'volunteers-16'])
st.update((d) => st.giveBack(st.findShift(d, 'teens-15')))
assert.deepEqual(st.findShift(now(), 'teens-15'), omer)

// The clock: on Tuesday Wednesday's shift has not started; the demo jump opens it.
const own = () => st.findShift(now(), 'volunteers-16')
assert.ok(own().day !== st.TODAY && st.startsAt(own()) > st.NOW)
st.setShiftDay(true)
assert.ok(own().day === st.TODAY && st.startsAt(own()) <= st.NOW)
assert.equal(own().status, 'confirmed')
st.setShiftDay(false)
assert.equal(st.TODAY, 15)

// Tools Inbal brings from home come off the shortage that both she and Guy see.
assert.equal(st.eventShortage(now()).missing, 7)
st.update((d) => { d.event.brings.trowel = 3 })
assert.equal(st.eventShortage(now()).missing, 4)
console.log('shifts ok')
