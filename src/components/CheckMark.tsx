import { motion, useReducedMotion, type Transition } from 'motion/react'

/** The tick inside the 44px circle, drawn on a 24px grid. */
const TICK = 'M5 12.5l4.5 4.5L19 7.5'

// Kowalski's ease-out: fast start, soft landing. The whole check-off stays under 300 ms.
const EASE = [0.23, 1, 0.32, 1] as const
const OFF: Transition = { duration: 0.12, ease: EASE }
const INSTANT: Transition = { duration: 0 }

/**
 * The fill grows from the centre on a light spring, then the tick draws itself.
 * `initial={false}`: a habit that is already done renders done, without replaying the
 * animation on load or when switching views. Stamp and arc variants: see archive/.
 */
export function CheckMark({ done }: { done: boolean }) {
  const reduce = useReducedMotion() ?? false
  return (
    <span className={`relative grid size-11 shrink-0 place-items-center rounded-full border-2 transition-colors duration-150 ${
      done ? 'border-accent' : 'border-line-strong'}`}>
      <motion.span
        className="absolute -inset-0.5 rounded-full bg-accent"
        initial={false}
        animate={{ scale: done ? 1 : 0.4, opacity: done ? 1 : 0 }}
        transition={reduce ? INSTANT : done ? { type: 'spring', duration: 0.3, bounce: 0.25 } : OFF}
      />
      <svg viewBox="0 0 24 24" className="relative size-5 text-bg" fill="none" stroke="currentColor"
        strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <motion.path
          d={TICK}
          initial={false}
          animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
          transition={reduce ? INSTANT : done ? { duration: 0.18, delay: 0.06, ease: EASE } : OFF}
        />
      </svg>
    </span>
  )
}
