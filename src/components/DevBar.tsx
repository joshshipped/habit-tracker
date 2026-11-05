import { dayKeyOf } from '@/lib/date'
import { makeDemoState } from '@/lib/demo'
import { DEMO_STORAGE_KEY, initialState, save } from '@/lib/store'

type Props = {
  demo: boolean
  onToggleDemo: () => void
  onRegenerated: () => void
}

const button =
  'press rounded-xl border border-dashed border-line-strong px-3 py-1.5 text-sm text-ink-muted hover:text-ink'

/** Dev-only. Demo data; none of this ships. */
export function DevBar({ demo, onToggleDemo, onRegenerated }: Props) {
  function regenerate() {
    save(makeDemoState(dayKeyOf(new Date()), Date.now() % 100_000), DEMO_STORAGE_KEY)
    onRegenerated()
  }

  // A demo record without any habit, to see the empty state and day 1.
  function startEmpty() {
    save(initialState(dayKeyOf(new Date())), DEMO_STORAGE_KEY)
    onRegenerated()
  }

  return (
    <section aria-label="Developer" className="mt-4 flex flex-col gap-3 border-t border-dashed border-line pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="label mr-1 text-[0.65rem] text-ink-faint">dev</span>
        <button type="button" onClick={onToggleDemo} aria-pressed={demo} className={button}>
          {demo ? 'Back to real data' : 'Demo data'}
        </button>
        {demo && (
          <>
            <button type="button" onClick={regenerate} className={button}>
              Regenerate
            </button>
            <button type="button" onClick={startEmpty} className={button}>
              Empty start
            </button>
          </>
        )}
      </div>
    </section>
  )
}
