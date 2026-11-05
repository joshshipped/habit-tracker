import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'

/**
 * Counts from 0 up to `target` once, with the same ease-out feel as the bars. It holds at
 * 0 until `running` turns true, so the caller can start it together with a CSS animation
 * (from that animation's start event). Returns the target right away when disabled or
 * under reduced motion.
 */
export function useCountUp(target: number, enabled: boolean, running: boolean, duration = 480): number {
  const reduce = useReducedMotion() ?? false
  const animate = enabled && !reduce
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!animate || !running) return
    let raf = 0
    const start = performance.now()
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      setValue(Math.round(target * (1 - (1 - p) ** 3)))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [animate, running, target, duration])

  return animate ? value : target
}
