import { addDays, diffDays, type DayKey } from './date'

export type PauseStatus =
  | { kind: 'doneToday' }
  /** Not done today yet. `days` = fully missed days since the last check (today excluded). */
  | { kind: 'pause'; days: number; overPlan: boolean }

/**
 * Everything here is derived from the check list — nothing like "streak" or
 * "missed" is ever stored. Before the first check, the day before the start counts
 * as the reference point, so day 1 begins with a pause of 0.
 */
export function pauseStatus(
  days: DayKey[],
  today: DayKey,
  startedOn: DayKey,
  maxPause: number,
): PauseStatus {
  if (days.includes(today)) return { kind: 'doneToday' }
  const past = days.filter((d) => d < today)
  const reference = past.length ? past[past.length - 1] : addDays(startedOn, -1)
  const missed = Math.max(0, diffDays(reference, today) - 1)
  return { kind: 'pause', days: missed, overPlan: missed > maxPause }
}

/**
 * Done days within [from, today], and how many days count. Today only counts once it
 * is checked — an open day is not judged until it is over.
 */
export function consistency(days: DayKey[], from: DayKey, today: DayKey) {
  const total = diffDays(from, today) + (days.includes(today) ? 1 : 0)
  const done = days.filter((d) => d >= from && d <= today).length
  return { done, total }
}

/** The last check before today, or the day before the start if there is none yet. */
function lastBefore(days: DayKey[], today: DayKey, startedOn: DayKey): DayKey {
  const past = days.filter((d) => d < today)
  return past.length ? past[past.length - 1] : addDays(startedOn, -1)
}

/** The days off between the last check and today (today itself excluded). */
export function breakDays(days: DayKey[], today: DayKey, startedOn: DayKey): DayKey[] {
  const from = lastBefore(days, today, startedOn)
  const n = Math.max(0, diffDays(from, today) - 1)
  return Array.from({ length: n }, (_, i) => addDays(from, i + 1))
}

/** Checked today after a longer break than planned. Derived, never stored. */
export function isComeback(days: DayKey[], today: DayKey, startedOn: DayKey, maxPause: number): boolean {
  return days.includes(today) && breakDays(days, today, startedOn).length > maxPause
}

export function dayNumber(startedOn: DayKey, today: DayKey): number {
  return diffDays(startedOn, today) + 1
}
