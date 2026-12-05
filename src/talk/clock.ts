/** "4:05" or "-0:12" from seconds. */
export function formatClock(seconds: number): string {
  const sign = seconds < 0 ? '-' : '';
  const s = Math.abs(Math.trunc(seconds));
  return `${sign}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export type ClockState = 'neutral' | 'warning' | 'over';

/** Neutral, yellow from 1:00 left, red at 0:00 (then it counts the overtime). */
export function clockState(remainingSeconds: number): ClockState {
  if (remainingSeconds <= 0) return 'over';
  if (remainingSeconds <= 60) return 'warning';
  return 'neutral';
}
