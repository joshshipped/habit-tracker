import { addDays, diffDays, type DayKey } from './date'
import { trackedOn, type Habit, type State } from './store'

/** 'YYYY-MM' */
export type MonthKey = string

export function monthOf(day: DayKey): MonthKey {
  return day.slice(0, 7)
}

export function firstOfMonth(month: MonthKey): DayKey {
  return `${month}-01`
}

export function lastOfMonth(month: MonthKey): DayKey {
  return addDays(firstOfMonth(nextMonth(month)), -1)
}

export function nextMonth(month: MonthKey): MonthKey {
  const [y, m] = month.split('-').map(Number)
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`
}

export function previousMonth(month: MonthKey): MonthKey {
  const [y, m] = month.split('-').map(Number)
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`
}

export function monthName(month: MonthKey, style: 'long' | 'short' | 'narrow' = 'long'): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', {
    month: style,
    timeZone: 'UTC',
  })
}

/** Every day of a month that counts for a habit: from its start, until today or its archiving. */
export function trackedDays(month: MonthKey, habit: Habit, today: DayKey): DayKey[] {
  const from = firstOfMonth(month) > habit.startedOn ? firstOfMonth(month) : habit.startedOn
  let to = lastOfMonth(month) < today ? lastOfMonth(month) : today
  if (habit.archivedOn && habit.archivedOn <= to) to = addDays(habit.archivedOn, -1)
  if (from > to) return []
  return Array.from({ length: diffDays(from, to) + 1 }, (_, i) => addDays(from, i))
}

/**
 * A day is on course when it was done, or when the pause it sits in is still within the
 * plan. Today, while still open, follows the same rule as the live pause status: it only
 * counts against you once it is over.
 */
export function isOnCourse(
  checked: Set<DayKey>,
  sorted: DayKey[],
  day: DayKey,
  startedOn: DayKey,
  today: DayKey,
  maxPause: number,
): boolean {
  if (checked.has(day)) return true
  let reference = addDays(startedOn, -1)
  for (const d of sorted) {
    if (d >= day) break
    reference = d
  }
  const missedThroughDay = diffDays(reference, day) - (day === today ? 1 : 0)
  return missedThroughDay <= maxPause
}

export type MonthStat = {
  /** Days actually checked off. */
  checked: number
  /** Days done or inside the allowed pause. */
  onCourse: number
  /** Days of the month that count so far (an open today is left out). */
  total: number
}

export function monthStat(days: DayKey[], month: MonthKey, habit: Habit, today: DayKey): MonthStat {
  const { startedOn, maxPause } = habit
  const checked = new Set(days)
  const sorted = [...days].sort()
  const tracked = trackedDays(month, habit, today)
  let done = 0
  let onCourse = 0
  for (const day of tracked) {
    // An open today is not judged either way until it is over.
    if (day === today && !checked.has(day)) continue
    if (checked.has(day)) done++
    if (isOnCourse(checked, sorted, day, startedOn, today, maxPause)) onCourse++
  }
  const total = tracked.length - (tracked.includes(today) && !checked.has(today) ? 1 : 0)
  return { checked: done, onCourse, total }
}

/** Habits tracked on a day, and how many of them were done: a calendar cell's intensity. */
export function dayActivity(state: State, day: DayKey): { done: number; tracked: number } {
  const habits = state.habits.filter((h) => trackedOn(h, day))
  return {
    tracked: habits.length,
    done: habits.filter((h) => state.checks[h.id]?.includes(day)).length,
  }
}
