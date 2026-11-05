import { useState, type Dispatch } from 'react'
import type { DayKey } from '@/lib/date'
import { isActive, type Action, type State } from '@/lib/store'
import { HabitCard } from './HabitCard'
import { AddHabit } from './habits/AddHabit'
import { EditHabits } from './habits/EditHabits'
import { EmptyState } from './habits/EmptyState'

type Props = {
  state: State
  today: DayKey
  dispatch: Dispatch<Action>
}

export function TodayView({ state, today, dispatch }: Props) {
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  const active = state.habits.filter(isActive)
  const archived = state.habits.filter((h) => !isActive(h))
  const add = (name: string, maxPause: number) => {
    dispatch({ type: 'add', name, maxPause, today })
    setAdding(false)
  }

  if (state.habits.length === 0) return <EmptyState onAdd={add} />

  return (
    <section aria-label="Today">
      <div className="mb-3 flex justify-end">
        <button type="button" onClick={() => setEditing((e) => !e)} aria-pressed={editing}
          className="press rounded-lg px-3 py-1.5 text-sm font-semibold text-ink-muted hover:text-ink">
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>

      {editing ? (
        <EditHabits
          active={active}
          archived={archived}
          onEdit={(habitId, name, maxPause) => dispatch({ type: 'edit', habitId, name, maxPause })}
          onArchive={(habitId) => dispatch({ type: 'archive', habitId, today })}
          onRestore={(habitId) => dispatch({ type: 'restore', habitId })}
        />
      ) : active.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {active.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              days={state.checks[habit.id] ?? []}
              today={today}
              onToggle={(day) => dispatch({ type: 'toggle', habitId: habit.id, day, today })}
            />
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-line px-4 py-3 text-sm text-ink-muted">
          All habits are archived. Restore one under Edit, or add a new one.
        </p>
      )}

      <div className="mt-3">
        {adding ? (
          <AddHabit onAdd={add} onCancel={() => setAdding(false)} />
        ) : (
          <button type="button" onClick={() => setAdding(true)}
            className="press w-full rounded-[1.25rem] border border-dashed border-line-strong py-4 text-sm font-semibold text-ink-muted hover:text-ink">
            Add habit
          </button>
        )}
      </div>
    </section>
  )
}
