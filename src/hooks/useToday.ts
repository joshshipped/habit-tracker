import { useEffect, useState } from 'react'
import { dayKeyOf, type DayKey } from '@/lib/date'

/**
 * The logical day, kept fresh when the app stays open past 04:00 or comes back
 * from the background (the usual case for an installed PWA).
 */
export function useToday(): DayKey {
  const [today, setToday] = useState(() => dayKeyOf(new Date()))

  useEffect(() => {
    const refresh = () => setToday(dayKeyOf(new Date()))
    const id = window.setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return today
}
