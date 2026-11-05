import { startTransition, useState, type CSSProperties } from 'react'
import { diffDays, formatDayMonth, formatLong, type DayKey } from '@/lib/date'
import { dayActivity, monthName, monthStat, type MonthKey } from '@/lib/stats'
import type { State } from '@/lib/store'
import { MiniMonth } from './shared'
import { intensity, pct } from './style'
import { SubSwitch } from './SubSwitch'

type Lens = 'days' | 'months'

/** Year: every day as a wall calendar (Days), or each habit month by month (Months). */
export function YearView({ state, today }: { state: State; today: DayKey }) {
  const [lens, setLens] = useState<Lens>('days')
  const year = today.slice(0, 4)
  const months: MonthKey[] = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`)
  const tracked = Math.max(0, diffDays(state.startedOn > `${year}-01-01` ? state.startedOn : `${year}-01-01`, today) + 1)

  return (
    <section aria-labelledby="year-title">
      <div className="flex items-end justify-between gap-4">
        <h2 id="year-title" className="font-display text-3xl font-bold">{year}</h2>
        <SubSwitch
          label="Year lens"
          value={lens}
          onChange={(v) => startTransition(() => setLens(v))}
          options={[
            { id: 'days', label: 'Days' },
            { id: 'months', label: 'Months' },
          ]}
        />
      </div>
      <p className="mt-1 text-sm text-ink-muted">
        Tracking since {formatDayMonth(state.startedOn)} ({tracked} {tracked === 1 ? 'day' : 'days'}).
      </p>
      <div className="mt-6">
        {lens === 'days'
          ? <Calendar state={state} today={today} months={months} />
          : <Matrix state={state} today={today} months={months} />}
      </div>
    </section>
  )
}

type LensProps = { state: State; today: DayKey; months: MonthKey[] }

const PARTIAL_BELOW = 7

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

/** The wave runs from today back to the first tracked day of the year in this long. */
const WAVE_MS = 600

function dayCell(state: State, today: DayKey, day: DayKey, wave: { span: number }, picked: DayKey | null) {
  // Untracked days stay faintly visible so the year keeps its shape from day 1.
  const { done, tracked } = dayActivity(state, day)
  if (day > today || tracked === 0) return { className: 'bg-white/[0.025]' }
  const back = diffDays(day, today)
  const ring = day === picked ? 'ring-2 ring-ink' : day === today ? 'ring-1 ring-ink/70' : ''
  return {
    style: { ...intensity(done / tracked), ...delay(Math.round((back / wave.span) * WAVE_MS)) },
    className: `${ring} anim-cell`,
    title: `${day}: ${done} of ${tracked}`,
  }
}

/** Twelve small month calendars. Reads like a wall calendar, fits a phone. */
function Calendar({ state, today, months }: LensProps) {
  // On entering, the days appear from today backwards: the newest first, the oldest tracked
  // day of the year last. Months variant: see archive/.
  const yearStart = `${today.slice(0, 4)}-01-01`
  const first = state.habits.reduce((min, h) => (h.startedOn < min ? h.startedOn : min), today)
  const wave = { span: Math.max(1, diffDays(first > yearStart ? first : yearStart, today)) }

  // The shade alone hides 3 of 4 against 4 of 4, and phones have no hover title, so a tap
  // writes the day out below. One handler for the whole grid instead of 365 buttons.
  // Cue variants (dot, size, marks): see archive/.
  const [picked, setPicked] = useState<DayKey | null>(null)
  function pick(target: EventTarget) {
    const day = (target as HTMLElement).closest<HTMLElement>('[data-day]')?.dataset.day
    if (day && day <= today && dayActivity(state, day).tracked > 0) setPicked(day)
  }
  const detail = picked && dayActivity(state, picked)

  return (
    <div>
      <div className="grid grid-cols-3 gap-x-4 gap-y-5" onClick={(e) => pick(e.target)}>
        {months.map((m) => (
          <MiniMonth key={m} month={m} label={monthName(m, 'short')}
            cell={(d) => dayCell(state, today, d, wave, picked)} />
        ))}
      </div>
      <p aria-live="polite" className="mt-4 text-sm tabular-nums text-ink-muted">
        {detail
          ? <><span className="text-ink">{formatLong(picked)}</span> · {detail.done} of {detail.tracked} habits</>
          : 'Tap a day to see how many habits you did.'}
      </p>
      <div className="mt-5 flex items-center gap-1.5 text-xs text-ink-muted">
        <span className="mr-1">None</span>
        {[0, 0.25, 0.5, 0.75, 1].map((level) => (
          <span key={level} className="size-3 rounded-[3px]" style={intensity(level)} />
        ))}
        <span className="ml-1">all habits that day</span>
      </div>
    </div>
  )
}

/** One row per habit, one cell per month — the year at month resolution. */
function Matrix({ state, today, months }: LensProps) {
  return (
    <div>
      <div className="mb-2 grid grid-cols-12 gap-1 text-center text-[0.65rem] text-ink-muted">
        {months.map((m) => <span key={m}>{monthName(m, 'narrow')}</span>)}
      </div>
      <ul className="flex flex-col gap-4">
        {state.habits.filter((habit) => months.some((m) => monthStat([], m, habit, today).total > 0)).map((habit) => {
          const days = state.checks[habit.id] ?? []
          return (
            <li key={habit.id}>
              <p className="mb-1.5 text-sm font-semibold">{habit.name}</p>
              <div className="grid grid-cols-12 gap-1">
                {months.map((m) => {
                  const s = monthStat(days, m, habit, today)
                  if (!s.total) return <span key={m} className="aspect-square rounded-[4px] border border-dashed border-line" />
                  // A month with only a few tracked days is marked partial, not judged.
                  const partial = s.total < PARTIAL_BELOW
                  return <span key={m} title={`${monthName(m)}: ${pct(s.checked, s.total)}% of ${s.total} days`}
                    className={`aspect-square rounded-[4px] ${partial ? 'scale-[0.55]' : ''}`}
                    style={intensity(s.checked / s.total)} />
                })}
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-5 text-xs text-ink-muted">
        The stronger the color, the more days you checked off that month. Empty outlines are
        months without tracked days, and small squares had fewer than {PARTIAL_BELOW} tracked days.
      </p>
    </div>
  )
}
