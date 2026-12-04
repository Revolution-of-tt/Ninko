/** Keep a value between min and max (used for Trust and Suspicion, 0–100). */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
