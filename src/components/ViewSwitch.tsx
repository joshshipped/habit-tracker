import { motion } from 'motion/react'

export type View = 'today' | 'month' | 'year'

const VIEWS: { id: View; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year' },
]

export function ViewSwitch({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <nav aria-label="View" className="mb-8 grid grid-cols-3 rounded-xl border border-line p-1">
      {VIEWS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-current={view === id ? 'page' : undefined}
          className={`press relative rounded-lg py-2 text-sm font-semibold transition-colors duration-150 ${
            view === id ? 'text-ink' : 'text-ink-muted hover:text-ink'
          }`}
        >
          {view === id && (
            <motion.span
              layoutId="view-pill"
              className="absolute inset-0 rounded-lg bg-white/8"
              transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }}
            />
          )}
          <span className="relative">{label}</span>
        </button>
      ))}
    </nav>
  )
}
