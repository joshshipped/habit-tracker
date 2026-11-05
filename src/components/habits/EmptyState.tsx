import { AddHabit } from './AddHabit'

type Props = { onAdd: (name: string, maxPause: number) => void }

/**
 * Taste field 4: the today view before any habit exists. It explains the counting rule
 * with a made-up week before there is a real one. Quiet and starters variants: archive/.
 */
export function EmptyState({ onAdd }: Props) {
  return (
    <section aria-labelledby="empty-title">
      <h2 id="empty-title" className="font-display text-3xl font-bold">Start with one habit.</h2>
      <p className="mt-2 text-ink-muted">
        Pick something you want to do on most days. You can add more later.
      </p>

      <RuleExample />

      <div className="mt-6">
        <AddHabit onAdd={onAdd} />
      </div>
    </section>
  )
}

/** A made-up week that shows how the app counts, before there is a real one. */
function RuleExample() {
  // M T W T F S S: done, off, off, done, off, off, off (the last one is beyond 2 days)
  const week = ['done', 'off', 'off', 'done', 'off', 'off', 'over'] as const
  const letters = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  return (
    <figure className="mt-6 rounded-[1.25rem] border border-line bg-surface p-5">
      <ol className="grid grid-cols-7 gap-1.5" aria-hidden>
        {week.map((kind, i) => (
          <li key={i} className="flex flex-col items-center gap-1.5">
            <span className="text-[0.7rem] text-ink-faint">{letters[i]}</span>
            <span className={`block h-8 w-full rounded-md border ${
              kind === 'done' ? 'border-accent bg-accent'
                : kind === 'off' ? 'border-transparent bg-white/12'
                  : 'border-line-strong'}`} />
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-sm text-ink-muted">
        With a rule of 2, the grey days are fine. Only the third day off in a row shows up as
        a longer break. Nothing resets, and the next check puts you back on course.
      </figcaption>
    </figure>
  )
}
