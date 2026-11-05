import { useId, useState } from 'react'
import { formatDayMonth } from '@/lib/date'
import { cleanName, MAX_NAME_LENGTH, type Habit } from '@/lib/store'
import { PauseSelect } from './PauseSelect'

type Props = {
  active: Habit[]
  archived: Habit[]
  onEdit: (id: string, name: string, maxPause: number) => void
  onArchive: (id: string) => void
  onRestore: (id: string) => void
}

/** Edit mode of the today view: rename, change the pause rule, archive and restore. */
export function EditHabits({ active, archived, onEdit, onArchive, onRestore }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {active.map((habit) => (
          <EditRow key={habit.id} habit={habit} onEdit={onEdit} onArchive={onArchive} />
        ))}
      </ul>
      {archived.length > 0 && (
        <section aria-labelledby="archived-title" className="mt-6">
          <h2 id="archived-title" className="text-sm font-semibold text-ink-muted">Archived</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Their history stays in the month and year views.
          </p>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {archived.map((habit) => (
              <li key={habit.id} className="flex items-center justify-between gap-4 py-3">
                <span>
                  <span className="block">{habit.name}</span>
                  <span className="block text-xs text-ink-muted">
                    Archived on {formatDayMonth(habit.archivedOn!)}
                  </span>
                </span>
                <button type="button" onClick={() => onRestore(habit.id)}
                  className="press rounded-xl border border-line px-4 py-2 text-sm text-ink-muted hover:text-ink">
                  Restore
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function EditRow({ habit, onEdit, onArchive }: {
  habit: Habit
  onEdit: Props['onEdit']
  onArchive: Props['onArchive']
}) {
  const id = useId()
  const [name, setName] = useState(habit.name)

  // Names are saved when the field is left; an empty field falls back to the old name.
  function commitName() {
    const clean = cleanName(name)
    if (!clean) return setName(habit.name)
    if (clean !== habit.name) onEdit(habit.id, clean, habit.maxPause)
    setName(clean)
  }

  return (
    <li className="rounded-[1.25rem] border border-line bg-surface p-5">
      <label htmlFor={`${id}-name`} className="sr-only">Name</label>
      <input
        id={`${id}-name`}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={commitName}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        maxLength={MAX_NAME_LENGTH}
        className="w-full rounded-xl border border-line bg-white/5 px-4 py-3 text-lg font-semibold text-ink focus:border-ink/50 focus:outline-none"
      />
      <p id={`${id}-pause-label`} className="mt-4 text-sm font-semibold">Days off that are fine</p>
      <div className="mt-2">
        <PauseSelect id={`${id}-pause`} value={habit.maxPause}
          onChange={(n) => onEdit(habit.id, habit.name, n)} />
      </div>
      <div className="mt-5 flex items-center justify-between gap-4 border-t border-line pt-4">
        <span className="text-xs text-ink-muted">Tracked since {formatDayMonth(habit.startedOn)}</span>
        <button type="button" onClick={() => onArchive(habit.id)}
          className="press rounded-xl border border-line px-4 py-2 text-sm text-ink-muted hover:text-ink">
          Archive
        </button>
      </div>
    </li>
  )
}
