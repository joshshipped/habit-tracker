/**
 * Check-off sounds, synthesized with Web Audio: no files, no library. Off by default.
 * The AudioContext is created on the first tap, because browsers only allow audio after a
 * user gesture. Undoing a check stays silent.
 */
const PREF_KEY = 'trainingarc.sound'
/** Quiet on purpose: a UI sound sits under whatever else is playing. */
const VOLUME = 0.18

let ctx: AudioContext | null = null

export function soundEnabled(): boolean {
  try {
    return localStorage.getItem(PREF_KEY) === 'on'
  } catch {
    return false
  }
}

export function setSoundEnabled(on: boolean): void {
  try {
    localStorage.setItem(PREF_KEY, on ? 'on' : 'off')
  } catch {
    // Without storage the choice just lasts until the next reload.
  }
}

function context(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** Schedules the tick at `at` (seconds, context time). `pitch` scales its frequency. */
export function schedule(ac: BaseAudioContext, at: number, pitch = 1): void {
  // A short, bright sine blip. Pop and wood variants: see archive/.
  const out = ac.createGain()
  out.connect(ac.destination)
  const osc = ac.createOscillator()
  osc.type = 'sine'
  osc.connect(out)
  osc.frequency.setValueAtTime(1320 * pitch, at)
  out.gain.setValueAtTime(0.0001, at)
  out.gain.exponentialRampToValueAtTime(VOLUME, at + 0.005)
  out.gain.exponentialRampToValueAtTime(0.0001, at + 0.06)
  osc.start(at)
  osc.stop(at + 0.07)
}

/** Plays a check-off sound if sound is on. A comeback plays it twice, the second higher. */
export function playCheck(comeback = false): void {
  if (!soundEnabled()) return
  const ac = context()
  if (!ac) return
  const now = ac.currentTime + 0.01
  schedule(ac, now)
  if (comeback) schedule(ac, now + 0.12, 1.5)
}

/** Plays once regardless of the setting: the preview when sound is switched on. */
export function previewSound(): void {
  const ac = context()
  if (ac) schedule(ac, ac.currentTime + 0.01)
}
