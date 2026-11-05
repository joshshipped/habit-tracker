import { PAUSE_OPTIONS } from '@/lib/store'

const HINT: Record<number, string> = {
  0: 'Every day',
  1: 'Up to 1 day off in a row',
  2: 'Up to 2 days off in a row',
  3: 'Up to 3 days off in a row',
}

/** The pause rule as four small buttons, with the meaning of the chosen one spelled out. */
export function PauseSelect({ value, onChange, id }: { value: number; onChange: (n: number) => void; id: string }) {
  return (
    <div>
      <div role="radiogroup" aria-labelledby={`${id}-label`} className="flex gap-1.5">
        {PAUSE_OPTIONS.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            onClick={() => onChange(n)}
            className={`press size-10 rounded-lg border text-sm font-semibold tabular-nums transition-colors duration-150 ${
              value === n ? 'border-ink/70 bg-white/8 text-ink' : 'border-line text-ink-muted hover:text-ink'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-sm text-ink-muted">{HINT[value]}</p>
    </div>
  )
}
