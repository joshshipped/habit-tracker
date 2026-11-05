import { addDays, type DayKey } from './date'

export type Habit = {
  id: string
  name: string
  /** Missed days in a row that still count as on course (0–3). */
  maxPause: number
  /** First day this habit is tracked. Nothing before it is judged. */
  startedOn: DayKey
  /**
   * Set when the habit is archived: it leaves the today view, its history stays in the
   * month and year views. The habit is tracked up to the day before.
   */
  archivedOn?: DayKey
}

export type State = {
  version: 2
  /** The day the app was first opened; "Day N" counts from here. */
  startedOn: DayKey
  habits: Habit[]
  /** habitId → sorted day keys on which it was done. */
  checks: Record<string, DayKey[]>
}

export const STORAGE_KEY = 'trainingarc.v1'
/** Dev-only demo data lives under its own key and never touches the real record. */
export const DEMO_STORAGE_KEY = 'trainingarc.demo.v1'

export const PAUSE_OPTIONS = [0, 1, 2, 3] as const
export const DEFAULT_PAUSE = 2
export const MAX_NAME_LENGTH = 40

/** Joshua's four habits. Used by the demo data; a fresh record starts empty. */
export const STARTER_HABITS: Omit<Habit, 'startedOn'>[] = [
  { id: 'duolingo', name: 'Duolingo', maxPause: 2 },
  { id: 'workout', name: 'Workout', maxPause: 2 },
  { id: 'reading', name: 'Read a chapter', maxPause: 2 },
  { id: 'content', name: '15 min of content', maxPause: 2 },
]

export function initialState(today: DayKey): State {
  return { version: 2, startedOn: today, habits: [], checks: {} }
}

export function isActive(habit: Habit): boolean {
  return !habit.archivedOn
}

/** Whether the habit was being tracked on a given day. */
export function trackedOn(habit: Habit, day: DayKey): boolean {
  return day >= habit.startedOn && (!habit.archivedOn || day < habit.archivedOn)
}

type V1 = {
  version: 1
  startedOn: DayKey
  habits: { id: string; name: string; maxPause: number }[]
  checks: Record<string, DayKey[]>
}

function validChecks(checks: unknown): checks is Record<string, DayKey[]> {
  return (
    !!checks &&
    typeof checks === 'object' &&
    Object.values(checks).every((days) => Array.isArray(days) && days.every((d) => typeof d === 'string'))
  )
}

/**
 * Accepts the current shape and older ones, returns the current shape or null.
 * v1 had one start date for everything; each habit inherits it.
 */
export function migrate(value: unknown): State | null {
  if (!value || typeof value !== 'object') return null
  const v = value as Partial<State> | Partial<V1>
  if (typeof v.startedOn !== 'string' || !Array.isArray(v.habits) || !validChecks(v.checks)) return null
  if (v.version === 2) return v as State
  if (v.version === 1) {
    const startedOn = v.startedOn
    return {
      version: 2,
      startedOn,
      habits: (v.habits as V1['habits']).map((h) => ({ ...h, startedOn })),
      checks: v.checks,
    }
  }
  return null
}

export function load(today: DayKey, key = STORAGE_KEY): State {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const state = migrate(JSON.parse(raw))
      if (state) return state
    }
  } catch {
    // Unreadable storage: start fresh rather than crash. Export is the real backup.
  }
  return initialState(today)
}

export function save(state: State, key = STORAGE_KEY): void {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {
    // Storage full or blocked; nothing sensible to do here.
  }
}

/** Only today and yesterday can change, and only while the habit is tracked. */
export function canToggle(day: DayKey, today: DayKey, habit: Habit): boolean {
  return (day === today || day === addDays(today, -1)) && trackedOn(habit, day)
}

export function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH)
}

function newId(): string {
  return `h-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export type Action =
  | { type: 'toggle'; habitId: string; day: DayKey; today: DayKey }
  | { type: 'add'; name: string; maxPause: number; today: DayKey }
  | { type: 'edit'; habitId: string; name: string; maxPause: number }
  | { type: 'archive'; habitId: string; today: DayKey }
  | { type: 'restore'; habitId: string }
  | { type: 'replace'; state: State }

export function reducer(state: State, action: Action): State {
  const update = (id: string, fn: (h: Habit) => Habit): State => ({
    ...state,
    habits: state.habits.map((h) => (h.id === id ? fn(h) : h)),
  })
  switch (action.type) {
    case 'toggle': {
      const habit = state.habits.find((h) => h.id === action.habitId)
      if (!habit || !canToggle(action.day, action.today, habit)) return state
      const days = state.checks[action.habitId] ?? []
      const next = days.includes(action.day)
        ? days.filter((d) => d !== action.day)
        : [...days, action.day].sort()
      return { ...state, checks: { ...state.checks, [action.habitId]: next } }
    }
    case 'add': {
      const name = cleanName(action.name)
      if (!name) return state
      const habit: Habit = { id: newId(), name, maxPause: action.maxPause, startedOn: action.today }
      return { ...state, habits: [...state.habits, habit], checks: { ...state.checks, [habit.id]: [] } }
    }
    case 'edit': {
      const name = cleanName(action.name)
      if (!name) return state
      return update(action.habitId, (h) => ({ ...h, name, maxPause: action.maxPause }))
    }
    case 'archive':
      return update(action.habitId, (h) => ({ ...h, archivedOn: action.today }))
    case 'restore':
      // The days in between were not tracked and count as days off from here on.
      return update(action.habitId, (h) => ({ ...h, archivedOn: undefined }))
    case 'replace':
      return action.state
  }
}
