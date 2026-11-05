import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { addDays, diffDays, weekdayInitial, weekOf, type DayKey } from '@/lib/date'
import { breakDays, consistency, isComeback, pauseStatus } from '@/lib/derive'
import { tick } from '@/lib/haptics'
import { playCheck } from '@/lib/sound'
import { isOnCourse } from '@/lib/stats'
import { canToggle, trackedOn, type Habit } from '@/lib/store'
import { CheckMark } from './CheckMark'

type Props = {
  habit: Habit
  days: DayKey[]
  today: DayKey
  onToggle: (day: DayKey) => void
}

type Status = ReturnType<typeof pauseStatus>

function statusText(status: Status, maxPause: number, comeback: boolean): string {
  if (status.kind === 'doneToday') return comeback ? 'Back on course' : 'Done today'
  if (status.days === 0) return 'Not done yet today'
  const off = `${status.days} ${status.days === 1 ? 'day' : 'days'} off`
  return status.overPlan ? `${off}, you planned up to ${maxPause}` : off
}

export function HabitCard({ habit, days, today, onToggle }: Props) {
  const { startedOn } = habit
  const reduce = useReducedMotion() ?? false
  const doneToday = days.includes(today)
  const status = pauseStatus(days, today, startedOn, habit.maxPause)
  const overPlan = status.kind === 'pause' && status.overPlan
  const comeback = isComeback(days, today, startedOn, habit.maxPause)
  const { done, total } = consistency(days, startedOn, today)
  const yesterday = addDays(today, -1)
  const set = new Set(days)
  const sorted = [...days].sort()
  const currentBreak = new Set(breakDays(days, today, startedOn))

  // Bumped when a check ends a longer break than planned; keys the wave so it plays once.
  const [wave, setWave] = useState(0)

  // Vibrate and play the sound only when something gets done; undoing stays silent.
  function toggle(day: DayKey) {
    const becomingDone = !days.includes(day)
    const endsBreak = becomingDone && day === today && overPlan
    if (becomingDone) {
      tick()
      playCheck(endsBreak)
    }
    if (endsBreak && !reduce) setWave((w) => w + 1)
    onToggle(day)
  }

  return (
    <li className="rounded-[1.25rem] border border-line bg-surface p-5">
      <button
        type="button"
        onClick={() => toggle(today)}
        aria-pressed={doneToday}
        // The whole row is the tap target, but only the checkbox gives under the finger.
        className="group flex w-full items-center gap-4 text-left"
      >
        <span
          aria-hidden
          className="shrink-0 transition-transform duration-[140ms] ease-(--ease-out-snap) group-active:scale-[0.9] motion-reduce:group-active:scale-100"
        >
          <CheckMark done={doneToday} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-semibold leading-tight">{habit.name}</span>
          <span className="mt-0.5 block text-sm text-ink-muted">
            {statusText(status, habit.maxPause, comeback)}
          </span>
        </span>
        {total > 0 && (
          <span className="shrink-0 text-right text-sm tabular-nums text-ink-muted">
            {done}/{total}
            <span className="block text-xs text-ink-faint">days</span>
          </span>
        )}
      </button>

      <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label={`${habit.name}, this week`}>
        {weekOf(today).map((day) => {
          const isDone = set.has(day)
          const editable = canToggle(day, today, habit)
          const outside = !trackedOn(habit, day) || day > today
          // Same language as the month view: a day off within the plan is a soft fill,
          // a day beyond it is an outline. Today stays unjudged while it is open.
          const offWithinPlan =
            !isDone && !outside && day !== today &&
            isOnCourse(set, sorted, day, startedOn, today, habit.maxPause)
          const label = `${day}${isDone ? ', done' : ''}${day === yesterday ? ' (yesterday)' : ''}`
          // Wave order: today first, then each break day further back.
          const waveIndex = day === today ? 0 : currentBreak.has(day) ? diffDays(day, today) : -1
          const cell = (
            <span
              className={`relative block h-8 rounded-md border transition-colors duration-150 ${
                isDone
                  ? 'border-accent bg-accent'
                  : outside
                    ? 'border-dashed border-line'
                    : offWithinPlan
                      ? 'border-transparent bg-white/12'
                      : 'border-line-strong'
              } ${day === today ? 'ring-1 ring-ink/60 ring-offset-2 ring-offset-bg' : ''}`}
            >
              {wave > 0 && waveIndex >= 0 && (
                <WaveCell key={wave} index={waveIndex} />
              )}
            </span>
          )
          return (
            <li key={day} className="flex flex-col items-center gap-1.5">
              <span className={`text-[0.7rem] ${day === today ? 'text-ink' : 'text-ink-faint'}`}>
                {weekdayInitial(day)}
              </span>
              {editable ? (
                <button
                  type="button"
                  onClick={() => toggle(day)}
                  aria-pressed={isDone}
                  aria-label={label}
                  className="press w-full"
                >
                  {cell}
                </button>
              ) : (
                <span className="w-full" aria-label={outside ? undefined : label}>
                  {cell}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </li>
  )
}

/**
 * The comeback wave: orange outlines lift one after another from today's cell back
 * across the break. They only light up for a moment; the days off stay days off. This is
 * the one effect allowed to take longer than 300 ms, because it happens rarely.
 */
function WaveCell({ index }: { index: number }) {
  return (
    <motion.span
      aria-hidden
      className="absolute -inset-px rounded-md border-2 border-accent"
      initial={{ opacity: 0, scale: 1 }}
      animate={{ opacity: [0, 1, 0], scale: [1, 1.14, 1] }}
      transition={{ duration: 0.42, delay: 0.12 + index * 0.06, times: [0, 0.35, 1], ease: [0.23, 1, 0.32, 1] }}
    />
  )
}
