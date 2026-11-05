import type { CSSProperties } from 'react'
import { addDays, diffDays, type DayKey } from '@/lib/date'
import { firstOfMonth, lastOfMonth, type MonthKey } from '@/lib/stats'

/** Monday-first calendar for one month: leading blanks, then one cell per day. */
export function MiniMonth({
  month,
  label,
  cell,
  gap = 2,
  className,
  style,
}: {
  month: MonthKey
  label?: string
  cell: (day: DayKey) => { style?: CSSProperties; className?: string; title?: string }
  gap?: number
  className?: string
  style?: CSSProperties
}) {
  const first = firstOfMonth(month)
  const lead = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7
  const count = diffDays(first, lastOfMonth(month)) + 1
  return (
    <figure className={`m-0 ${className ?? ''}`} style={style}>
      {label && <figcaption className="mb-1.5 text-xs text-ink-muted">{label}</figcaption>}
      <div className="grid grid-cols-7" style={{ gap }}>
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const day = addDays(first, i)
          const c = cell(day)
          return (
            <span key={day} data-day={day} title={c.title} style={c.style}
              className={`aspect-square rounded-[3px] ${c.className ?? ''}`} />
          )
        })}
      </div>
    </figure>
  )
}
