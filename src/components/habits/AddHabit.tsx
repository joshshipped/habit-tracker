import { useId, useState, type FormEvent } from 'react'
import { cleanName, DEFAULT_PAUSE, MAX_NAME_LENGTH } from '@/lib/store'
import { PauseSelect } from './PauseSelect'

type Props = {
  onAdd: (name: string, maxPause: number) => void
  onCancel?: () => void
}

export function AddHabit({ onAdd, onCancel }: Props) {
  const id = useId()
  const [name, setName] = useState('')
  const [maxPause, setMaxPause] = useState(DEFAULT_PAUSE)

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!cleanName(name)) return
    onAdd(name, maxPause)
    setName('')
    setMaxPause(DEFAULT_PAUSE)
  }

  return (
    <form onSubmit={submit} className="rounded-[1.25rem] border border-line bg-surface p-5">
      <label htmlFor={`${id}-name`} className="block text-sm font-semibold">Habit</label>
      <input
        id={`${id}-name`}
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={MAX_NAME_LENGTH}
        placeholder="Read a chapter"
        autoComplete="off"
        className="mt-2 w-full rounded-xl border border-line bg-white/5 px-4 py-3 text-ink placeholder:text-ink-faint focus:border-ink/50 focus:outline-none"
      />
      <p id={`${id}-pause-label`} className="mt-5 text-sm font-semibold">Days off that are fine</p>
      <div className="mt-2">
        <PauseSelect id={`${id}-pause`} value={maxPause} onChange={setMaxPause} />
      </div>
      <div className="mt-6 flex gap-2">
        <button
          type="submit"
          disabled={!cleanName(name)}
          className="press rounded-xl bg-accent px-5 py-2.5 font-semibold text-bg transition-colors duration-150 disabled:bg-white/8 disabled:text-ink-muted"
        >
          Add habit
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}
            className="press rounded-xl border border-line px-5 py-2.5 text-ink-muted hover:text-ink">
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
