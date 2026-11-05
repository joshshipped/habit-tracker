import { addDays, diffDays, type DayKey } from './date'
import { STARTER_HABITS, type State } from './store'

/**
 * Invented data for building the month and heatmap views. Dev-only, stored under its
 * own key, always labelled in the UI. Never Joshua's real record, never footage of it.
 */

// Small seeded PRNG so a given seed always produces the same demo history.
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
  }
}

// Base chance per habit, before the gentle improvement over time.
const BASE_CHANCE: Record<string, number> = {
  duolingo: 0.72,
  workout: 0.42,
  reading: 0.5,
  content: 0.58,
}

const DEMO_DAYS = 135
/** One shared break (a trip) so the over-pause state and a comeback exist. */
const BREAK_START = 70
const BREAK_LENGTH = 5
/** Days off Workout has right now in every demo history (planned: 2). */
const RECENT_BREAK = 5

export function makeDemoState(today: DayKey, seed = 1): State {
  const random = mulberry32(seed)
  const startedOn = addDays(today, -DEMO_DAYS)
  const checks: Record<string, DayKey[]> = {}

  for (const habit of STARTER_HABITS) {
    const days: DayKey[] = []
    for (let i = 0; i < DEMO_DAYS; i++) {
      if (i >= BREAK_START && i < BREAK_START + BREAK_LENGTH) continue
      const progress = i / DEMO_DAYS // later months are a bit better
      let chance = (BASE_CHANCE[habit.id] ?? 0.5) + progress * 0.2
      // Workouts need rest: less likely right after one.
      const day = addDays(startedOn, i)
      if (habit.id === 'workout' && days.length && diffDays(days[days.length - 1], day) === 1) {
        chance *= 0.35
      }
      if (random() < chance) days.push(day)
    }
    checks[habit.id] = days
  }

  // Workout always ends on a longer break than planned, so the pause state and the
  // comeback wave can be tried on every demo history.
  checks.workout = (checks.workout ?? []).filter((d) => d < addDays(today, -RECENT_BREAK))

  // Today stays open so the check-off can be tried on demo data too.
  const habits = STARTER_HABITS.map((h) => ({ ...h, startedOn }))
  return { version: 2, startedOn, habits, checks }
}
