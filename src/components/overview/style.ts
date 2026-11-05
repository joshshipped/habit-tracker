import type { CSSProperties } from 'react'

export function pct(n: number, total: number): number {
  return total ? Math.round((n / total) * 100) : 0
}

/** Percentage for display; nothing tracked yet reads as a dash, never as 0%. */
export function pctLabel(n: number, total: number): string {
  return total ? `${pct(n, total)}%` : '—'
}

/** Accent at a given strength; 0 = an empty but tracked cell. */
export function intensity(level: number): CSSProperties {
  if (level <= 0) return { backgroundColor: 'rgba(255,255,255,0.06)' }
  return { backgroundColor: `color-mix(in srgb, var(--color-accent) ${Math.round(level * 100)}%, #1a1a1a)` }
}
