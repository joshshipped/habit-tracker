import { startTransition, useEffect, useReducer, useState, ViewTransition, type ReactNode } from 'react'
import { Backup } from '@/components/Backup'
import { DevBar } from '@/components/DevBar'
import { MonthView } from '@/components/overview/MonthView'
import { YearView } from '@/components/overview/YearView'
import { SoundToggle } from '@/components/SoundToggle'
import { TodayView } from '@/components/TodayView'
import { ViewSwitch, type View } from '@/components/ViewSwitch'
import { useToday } from '@/hooks/useToday'
import { dayKeyOf, formatLong } from '@/lib/date'
import { makeDemoState } from '@/lib/demo'
import { dayNumber } from '@/lib/derive'
import { DEMO_STORAGE_KEY, load, reducer, save, STORAGE_KEY } from '@/lib/store'

const MODE_KEY = 'trainingarc.devmode'

function hasStored(key: string): boolean {
  try {
    return localStorage.getItem(key) !== null
  } catch {
    return false
  }
}

function initialDemo(): boolean {
  if (!import.meta.env.DEV) return false
  try {
    return sessionStorage.getItem(MODE_KEY) === 'demo'
  } catch {
    return false
  }
}

export default function App() {
  const [demo, setDemo] = useState(initialDemo)
  const [generation, setGeneration] = useState(0)
  const [view, setView] = useState<View>('today')

  function switchMode(next: boolean) {
    try {
      sessionStorage.setItem(MODE_KEY, next ? 'demo' : 'real')
    } catch {
      // Mode just won't survive a reload.
    }
    setDemo(next)
  }

  return (
    // Remounting per mode gives each record its own reducer — they can never mix.
    <Tracker
      key={demo ? `demo-${generation}` : 'real'}
      demo={demo}
      view={view}
      // Switching views is a transition, so React animates it as a view transition.
      onView={(v) => startTransition(() => setView(v))}
      footer={
        import.meta.env.DEV && (
          <DevBar
            demo={demo}
            onToggleDemo={() => switchMode(!demo)}
            onRegenerated={() => setGeneration((g) => g + 1)}
          />
        )
      }
    />
  )
}

type TrackerProps = {
  demo: boolean
  view: View
  onView: (v: View) => void
  footer: ReactNode
}

function Tracker({ demo, view, onView, footer }: TrackerProps) {
  const today = useToday()
  const storageKey = demo ? DEMO_STORAGE_KEY : STORAGE_KEY
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const now = dayKeyOf(new Date())
    if (import.meta.env.DEV && demo && !hasStored(DEMO_STORAGE_KEY)) return makeDemoState(now)
    return load(now, storageKey)
  })

  useEffect(() => save(state, storageKey), [state, storageKey])

  // Ask the browser not to evict local data — it is the only copy besides exports.
  useEffect(() => {
    void navigator.storage?.persist?.()
  }, [])

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pb-10 pt-[max(2.5rem,env(safe-area-inset-top))]">
      {demo && (
        <p role="status" className="label mb-6 rounded-lg border border-dashed border-ink-faint px-3 py-2 text-center text-xs text-ink-muted">
          Demo data. These days are made up.
        </p>
      )}
      <header className="mb-6">
        <p className="label text-xs text-accent">Training Arc</p>
        <h1 className="mt-2 font-display text-[clamp(2rem,8vw,2.6rem)] font-bold leading-[1.1]">
          {formatLong(today)}
        </h1>
        <p className="mt-1 text-ink-muted">Day {dayNumber(state.startedOn, today)}</p>
      </header>

      {/* Before the first habit there is nothing to look back on yet. */}
      {state.habits.length > 0 && <ViewSwitch view={view} onChange={onView} />}

      <ViewTransition key={view}>
        <div>
          {(view === 'today' || state.habits.length === 0) && (
            <TodayView state={state} today={today} dispatch={dispatch} />
          )}
          {view === 'month' && state.habits.length > 0 && <MonthView state={state} today={today} />}
          {view === 'year' && state.habits.length > 0 && <YearView state={state} today={today} />}
        </div>
      </ViewTransition>

      <footer className="mt-auto pt-12">
        <div className="mb-3">
          <SoundToggle />
        </div>
        {!demo && (
          <Backup state={state} today={today} onImport={(s) => dispatch({ type: 'replace', state: s })} />
        )}
        {footer}
        <p className="mt-6 text-xs text-ink-faint">
          v0 · built in public by <span className="text-accent">@josh.shipped</span>
        </p>
      </footer>
    </main>
  )
}
