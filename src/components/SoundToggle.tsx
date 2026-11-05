import { useState } from 'react'
import { previewSound, setSoundEnabled, soundEnabled } from '@/lib/sound'

/** Sound is off by default. Switching it on plays the sound once, so you know what it is. */
export function SoundToggle() {
  const [on, setOn] = useState(soundEnabled)
  function toggle() {
    const next = !on
    setSoundEnabled(next)
    setOn(next)
    if (next) previewSound()
  }
  return (
    <button type="button" onClick={toggle} aria-pressed={on}
      className="press rounded-xl border border-line px-4 py-2 text-sm text-ink-muted hover:text-ink">
      {on ? 'Sound on' : 'Sound off'}
    </button>
  )
}
