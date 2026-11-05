/**
 * Day keys are local calendar dates as 'YYYY-MM-DD'. A day switches at 04:00, so
 * something done at 1 a.m. still counts for the evening before.
 * Arithmetic runs in UTC on the key itself, which keeps it free of DST jumps.
 */
export type DayKey = string

export const DAY_START_HOUR = 4
const MS_PER_DAY = 86_400_000

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function toUtc(key: DayKey): number {
  const [y, m, d] = key.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

function fromUtc(ms: number): DayKey {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

/** The logical day a moment belongs to (local time, shifted by the 04:00 boundary). */
export function dayKeyOf(moment: Date): DayKey {
  const shifted = new Date(moment.getTime() - DAY_START_HOUR * 3_600_000)
  return `${shifted.getFullYear()}-${pad(shifted.getMonth() + 1)}-${pad(shifted.getDate())}`
}

export function addDays(key: DayKey, n: number): DayKey {
  return fromUtc(toUtc(key) + n * MS_PER_DAY)
}

/** Whole days from a to b (positive when b is later). */
export function diffDays(a: DayKey, b: DayKey): number {
  return Math.round((toUtc(b) - toUtc(a)) / MS_PER_DAY)
}

/** Monday-first week containing the given day. */
export function weekOf(key: DayKey): DayKey[] {
  const weekday = (new Date(toUtc(key)).getUTCDay() + 6) % 7 // Mon = 0
  const monday = addDays(key, -weekday)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

export function formatLong(key: DayKey): string {
  return new Date(toUtc(key)).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
}

export function formatDayMonth(key: DayKey): string {
  return new Date(toUtc(key)).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
}

export function weekdayInitial(key: DayKey): string {
  return new Date(toUtc(key))
    .toLocaleDateString('en-GB', { weekday: 'narrow', timeZone: 'UTC' })
}
