/**
 * A short tick on check-off. Android Chrome supports the Vibration API; iOS Safari and
 * desktop browsers ignore it, which is fine — the visual feedback carries on its own.
 */
export function tick(): void {
  try {
    navigator.vibrate?.(10)
  } catch {
    // Some browsers throw outside a user gesture; the tap is the only caller.
  }
}
