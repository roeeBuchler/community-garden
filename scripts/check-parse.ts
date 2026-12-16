// Run: node scripts/check-parse.ts
import assert from 'node:assert/strict'
import { parseCount, parseDayMonth } from '../src/parse.ts'

assert.equal(parseCount('1,248'), 1248)
assert.equal(parseCount('1.248'), 1248)
assert.equal(parseCount('1 248'), 1248)
assert.equal(parseCount('11 מ״ק'), 11)
assert.equal(parseCount(''), null)
assert.equal(parseCount('abc'), null)
assert.deepEqual(parseDayMonth('17/12'), { day: 17, month: 12 })
assert.deepEqual(parseDayMonth('17.12'), { day: 17, month: 12 })
assert.deepEqual(parseDayMonth('17.12.2026'), { day: 17, month: 12 })
assert.equal(parseDayMonth('32.12'), null)
assert.equal(parseDayMonth('17'), null)
console.log('parse ok')
