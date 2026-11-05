import assert from 'node:assert/strict'
import { addDays, dayKeyOf, diffDays, weekOf } from './date'
import { breakDays, consistency, isComeback, pauseStatus } from './derive'
import { canToggle, initialState, migrate, reducer, type Habit } from './store'
import { makeDemoState } from './demo'
import { dayActivity, lastOfMonth, monthStat, nextMonth, previousMonth, trackedDays } from './stats'

const h = (startedOn: string, extra: Partial<Habit> = {}): Habit =>
  ({ id: 'x', name: 'X', maxPause: 2, startedOn, ...extra })

// Day boundary at 04:00 local
assert.equal(dayKeyOf(new Date(2026, 9, 8, 1, 30)), '2026-10-07')
assert.equal(dayKeyOf(new Date(2026, 9, 8, 4, 0)), '2026-10-08')

// Date math across month/year and DST (last Sunday of October)
assert.equal(addDays('2026-10-31', 1), '2026-11-01')
assert.equal(addDays('2026-12-31', 1), '2027-01-01')
assert.equal(diffDays('2026-10-24', '2026-10-27'), 3)
assert.deepEqual(weekOf('2026-10-07'), [
  '2026-10-05', '2026-10-06', '2026-10-07', '2026-10-08',
  '2026-10-09', '2026-10-10', '2026-10-11',
])

// Pause: derived, never stored
const start = '2026-10-15'
assert.deepEqual(pauseStatus([], start, start, 2), { kind: 'pause', days: 0, overPlan: false })
assert.deepEqual(pauseStatus(['2026-10-15'], '2026-10-15', start, 2), { kind: 'doneToday' })
assert.deepEqual(pauseStatus(['2026-10-15'], '2026-10-16', start, 2), { kind: 'pause', days: 0, overPlan: false })
assert.deepEqual(pauseStatus(['2026-10-15'], '2026-10-18', start, 2), { kind: 'pause', days: 2, overPlan: false })
assert.deepEqual(pauseStatus(['2026-10-15'], '2026-10-19', start, 2), { kind: 'pause', days: 3, overPlan: true })
// A future-dated check (clock changes) never counts as "last done"
assert.deepEqual(pauseStatus(['2026-10-20'], '2026-10-16', start, 2), { kind: 'pause', days: 1, overPlan: false })

// Consistency
assert.deepEqual(consistency(['2026-10-15', '2026-10-17'], '2026-10-15', '2026-10-18'), { done: 2, total: 3 })
assert.deepEqual(consistency(['2026-10-15', '2026-10-18'], '2026-10-15', '2026-10-18'), { done: 2, total: 4 })
assert.deepEqual(consistency([], '2026-10-15', '2026-10-15'), { done: 0, total: 0 })

// Breaks and comebacks
assert.deepEqual(breakDays(['2026-10-15'], '2026-10-19', start), ['2026-10-16', '2026-10-17', '2026-10-18'])
assert.deepEqual(breakDays(['2026-10-15', '2026-10-19'], '2026-10-19', start), ['2026-10-16', '2026-10-17', '2026-10-18'])
assert.deepEqual(breakDays([], start, start), [])
assert.equal(isComeback(['2026-10-15', '2026-10-19'], '2026-10-19', start, 2), true)
assert.equal(isComeback(['2026-10-15', '2026-10-18'], '2026-10-18', start, 2), false)
assert.equal(isComeback(['2026-10-15'], '2026-10-19', start, 2), false) // not checked yet

// Only today and yesterday can change, never before the start
assert.equal(canToggle('2026-10-18', '2026-10-18', h(start)), true)
assert.equal(canToggle('2026-10-17', '2026-10-18', h(start)), true)
assert.equal(canToggle('2026-10-16', '2026-10-18', h(start)), false)
assert.equal(canToggle('2026-10-14', '2026-10-15', h(start)), false)
// Not after archiving
assert.equal(canToggle('2026-10-18', '2026-10-18', h(start, { archivedOn: '2026-10-17' })), false)

let s = initialState(start)
assert.deepEqual(s.habits, [])
s = reducer(s, { type: 'add', name: '  Workout  ', maxPause: 2, today: start })
assert.equal(s.habits[0].name, 'Workout')
assert.equal(s.habits[0].startedOn, start)
const wid = s.habits[0].id
s = reducer(s, { type: 'add', name: '   ', maxPause: 2, today: start })
assert.equal(s.habits.length, 1) // empty names are ignored
s = reducer(s, { type: 'toggle', habitId: wid, day: '2026-10-15', today: '2026-10-15' })
assert.deepEqual(s.checks[wid], ['2026-10-15'])
s = reducer(s, { type: 'toggle', habitId: wid, day: '2026-10-15', today: '2026-10-15' })
assert.deepEqual(s.checks[wid], [])
const locked = reducer(s, { type: 'toggle', habitId: wid, day: '2026-10-13', today: '2026-10-15' })
assert.equal(locked, s)
s = reducer(s, { type: 'edit', habitId: wid, name: 'Gym', maxPause: 1 })
assert.equal(s.habits[0].name, 'Gym')
assert.equal(s.habits[0].maxPause, 1)
s = reducer(s, { type: 'archive', habitId: wid, today: '2026-10-20' })
assert.equal(s.habits[0].archivedOn, '2026-10-20')
s = reducer(s, { type: 'restore', habitId: wid })
assert.equal(s.habits[0].archivedOn, undefined)

// Migration from v1: every habit inherits the old single start date
const v1 = { version: 1, startedOn: '2026-10-12', habits: [{ id: 'a', name: 'A', maxPause: 2 }], checks: { a: ['2026-10-12'] } }
assert.deepEqual(migrate(v1), { version: 2, startedOn: '2026-10-12', habits: [{ id: 'a', name: 'A', maxPause: 2, startedOn: '2026-10-12' }], checks: { a: ['2026-10-12'] } })
assert.equal(migrate({ version: 3 }), null)
assert.equal(migrate('nope'), null)

// Demo data: deterministic, today left open, contains an over-pause break
const demoA = makeDemoState('2026-10-12', 7)
assert.deepEqual(demoA, makeDemoState('2026-10-12', 7))
assert.ok(Object.values(demoA.checks).every((d) => !d.includes('2026-10-12')))
assert.ok(Object.values(demoA.checks).every((d) => d.every((k) => k >= demoA.startedOn)))
// Workout always sits on a longer break than planned
assert.equal(breakDays(demoA.checks.workout, '2026-10-12', demoA.startedOn).length >= 5, true)
const breakDay = addDays(demoA.startedOn, 72)
assert.ok(Object.values(demoA.checks).every((d) => !d.includes(breakDay)))

// Months
assert.equal(lastOfMonth('2026-02'), '2026-02-28')
assert.equal(nextMonth('2026-12'), '2027-01')
assert.equal(previousMonth('2027-01'), '2026-12')
assert.equal(trackedDays('2026-10', h('2026-10-12'), '2026-10-14').length, 3)
assert.equal(trackedDays('2026-09', h('2026-10-12'), '2026-10-14').length, 0)
// Archived on the 20th: tracked up to the 19th
assert.equal(trackedDays('2026-10', h('2026-10-12', { archivedOn: '2026-10-20' }), '2026-10-25').length, 8)

// Month stat: checked vs on course (2-day pause allowed)
// Start 10-01, today 10-10. Done 01, 05, 06. Misses 02-04 (3 → day 04 is over plan),
// misses 07-09 (09 over plan), today 10 still open → not judged, left out.
const ms = monthStat(['2026-10-01', '2026-10-05', '2026-10-06'], '2026-10', h('2026-10-01'), '2026-10-10')
assert.deepEqual(ms, { checked: 3, onCourse: 7, total: 9 })
// Day 1, nothing checked yet: nothing to judge (no "100% on course" out of thin air)
assert.deepEqual(monthStat([], '2026-10', h('2026-10-12'), '2026-10-12'), { checked: 0, onCourse: 0, total: 0 })
// Today checked counts right away
assert.deepEqual(monthStat(['2026-10-12'], '2026-10', h('2026-10-12'), '2026-10-12'), { checked: 1, onCourse: 1, total: 1 })

// A habit added later only counts from its own start
assert.deepEqual(monthStat(['2026-11-10'], '2026-11', h('2026-11-10'), '2026-11-10'), { checked: 1, onCourse: 1, total: 1 })

// Day activity counts only habits tracked that day
const act = {
  version: 2 as const, startedOn: '2026-10-01',
  habits: [h('2026-10-01', { id: 'a' }), h('2026-10-10', { id: 'b' }), h('2026-10-01', { id: 'c', archivedOn: '2026-10-05' })],
  checks: { a: ['2026-10-03', '2026-10-12'], b: ['2026-10-12'], c: ['2026-10-03'] },
}
assert.deepEqual(dayActivity(act, '2026-10-03'), { done: 2, tracked: 2 })
assert.deepEqual(dayActivity(act, '2026-10-12'), { done: 2, tracked: 2 })
assert.deepEqual(dayActivity(act, '2026-10-07'), { done: 0, tracked: 1 })

console.log('✓ all checks passed')
