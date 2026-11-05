import { startTransition, useState, type CSSProperties } from 'react'
import { useCountUp } from '@/hooks/useCountUp'
import type { DayKey } from '@/lib/date'
import {
  isOnCourse,
  monthName,
  monthOf,
  monthStat,
  nextMonth,
  previousMonth,
  type MonthKey,
  type MonthStat,
} from '@/lib/stats'
import { isActive, trackedOn, type Habit, type State } from '@/lib/store'
import { MiniMonth } from './shared'
import { pct, pctLabel } from './style'
import { SubSwitch } from './SubSwitch'

type Row = { habit: Habit; cur: MonthStat; prev: MonthStat }
type Lens = 'compare' | 'days'

/**
 * Month: "am I better than last month?" (Compare) and "on which days exactly?" (Days).
 * Numbers count checked days — that is what can grow. Being on course is said in words.
 */
export function MonthView({ state, today }: { state: State; today: DayKey }) {
  const [lens, setLens] = useState<Lens>('compare')
  const cur = monthOf(today)
  const prev = previousMonth(cur)
  const rows: Row[] = state.habits
    .map((habit) => {
      const days = state.checks[habit.id] ?? []
      return { habit, cur: monthStat(days, cur, habit, today), prev: monthStat(days, prev, habit, today) }
    })
    // Archived habits stay in the comparison while they have days in either month.
    .filter((r) => isActive(r.habit) || r.cur.total > 0 || r.prev.total > 0)
  const hasPrev = rows.some((r) => r.prev.total > 0)
  const props = { rows, cur, prev, hasPrev, state, today }

  return (
    <section aria-labelledby="month-title">
      <div className="flex items-end justify-between gap-4">
        <h2 id="month-title" className="font-display text-3xl font-bold">{monthName(cur)}</h2>
        <SubSwitch
          label="Month lens"
          value={lens}
          onChange={(v) => startTransition(() => setLens(v))}
          options={[
            { id: 'compare', label: 'Compare' },
            { id: 'days', label: 'Days' },
          ]}
        />
      </div>
      <p className="mt-1 text-sm text-ink-muted">
        Days checked off so far{hasPrev ? `, with ${monthName(prev)} for comparison` : ''}.
      </p>
      {!hasPrev && (
        <p className="mt-4 rounded-xl border border-line px-4 py-3 text-sm text-ink-muted">
          This is your first month, so there is nothing to compare yet. In {monthName(nextMonth(cur))},{' '}
          {monthName(cur)} will show up here next to it.
        </p>
      )}
      <div className="mt-6">
        {lens === 'compare' ? <Compare {...props} /> : <Days {...props} />}
      </div>
    </section>
  )
}

type LensProps = {
  rows: Row[]
  cur: MonthKey
  prev: MonthKey
  hasPrev: boolean
  state: State
  today: DayKey
}

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

function Compare({ rows, cur, prev, hasPrev }: LensProps) {
  const tracked = rows.filter((r) => r.cur.total > 0)
  // One sentence while everything is on course; per-habit lines once anything is not.
  const allOnCourse = tracked.length > 0 && tracked.every((r) => r.cur.onCourse === r.cur.total)
  return (
    <div>
      {allOnCourse && (
        <p className="mb-7 text-ink">
          {tracked.length === rows.length ? 'All habits' : 'Every tracked habit'} on course every day so far.
        </p>
      )}
      <ul className="flex flex-col gap-7">
        {rows.map(({ habit, cur: c, prev: p }, i) => (
          <li key={habit.id}>
            <p className="font-semibold">{habit.name}</p>
            {/* One shared grid: both bars start and end at the same x, so lengths compare honestly. */}
            <div className="mt-2.5 grid grid-cols-[2.75rem_1fr_3.25rem] items-center gap-x-3 gap-y-2 tabular-nums">
              <BarRow label={monthName(cur, 'short')} stat={c} strong delayMs={i * 50} />
              {hasPrev && (
                <BarRow label={monthName(prev, 'short')} stat={p} delayMs={i * 50 + 70} />
              )}
            </div>
            {!allOnCourse && c.total > 0 && (
              <p className="mt-2.5 text-sm text-ink-muted">
                {c.onCourse === c.total
                  ? 'On course every day so far'
                  : `On course ${c.onCourse} of ${c.total} days`}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * On entering the view each bar grows from the left, one habit after another, and its
 * percentage counts up with it. Fade and grow-only variants: see archive/.
 */
function BarRow({ label, stat, strong = false, delayMs }: {
  label: string
  stat: MonthStat
  strong?: boolean
  delayMs: number
}) {
  // The number starts counting when the bar starts growing, so both land together.
  const [started, setStarted] = useState(false)
  const counted = useCountUp(pct(stat.checked, stat.total), true, started)
  return (
    <>
      <span className={`text-xs ${strong ? 'text-ink' : 'text-ink-muted'}`}>{label}</span>
      <div className={`overflow-hidden rounded-full bg-white/6 ${strong ? 'h-2.5' : 'h-1.5'}`}>
        <div
          className={`h-full rounded-full ${strong ? 'bg-accent' : 'bg-ink-faint'} anim-bar`}
          style={{ width: `${pct(stat.checked, stat.total)}%`, ...delay(delayMs) }}
          onAnimationStart={() => setStarted(true)}
        />
      </div>
      <span className={`text-right ${strong ? 'text-sm font-semibold text-ink' : 'text-xs text-ink-muted'}`}>
        {stat.total ? `${counted}%` : pctLabel(stat.checked, stat.total)}
      </span>
    </>
  )
}

function Days({ rows, cur, prev, hasPrev, state, today }: LensProps) {
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {rows.map(({ habit, cur: c, prev: p }) => {
          const days = state.checks[habit.id] ?? []
          const set = new Set(days)
          const sorted = [...days].sort()
          const cell = (day: DayKey) => {
            if (!trackedOn(habit, day) || day > today) return { className: 'border border-dashed border-line' }
            if (set.has(day)) return { className: 'bg-accent', title: `${day} done` }
            // An open today is not judged — it gets the today ring, not a pause shade.
            if (day === today) return { className: 'ring-1 ring-ink/70', title: `${day} open` }
            if (isOnCourse(set, sorted, day, habit.startedOn, today, habit.maxPause))
              return { className: 'bg-white/12', title: `${day}: day off` }
            return { className: 'border border-line-strong', title: `${day}: more days off than planned` }
          }
          return (
            <li key={habit.id} className="rounded-[1.25rem] border border-line bg-surface p-4">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="font-semibold">{habit.name}</span>
                <span className="text-sm tabular-nums text-ink-muted">
                  {c.total ? `${c.checked}/${c.total}` : '—'}
                  {hasPrev && <span className="ml-2">({monthName(prev, 'short')} {p.checked}/{p.total})</span>}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <MiniMonth month={prev} label={monthName(prev, 'short')} cell={cell} />
                <MiniMonth month={cur} label={monthName(cur, 'short')} cell={cell} />
              </div>
            </li>
          )
        })}
      </ul>
      <Legend />
    </div>
  )
}

function Legend() {
  const items = [
    ['bg-accent', 'done'],
    ['bg-white/12', 'day off'],
    ['border border-line-strong', 'more days off than planned'],
  ] as const
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
      {items.map(([cls, label]) => (
        <li key={label} className="flex items-center gap-1.5">
          <span className={`size-2.5 rounded-[3px] ${cls}`} /> {label}
        </li>
      ))}
    </ul>
  )
}
