export interface GameFeedback {
  combo: number;
  bestCombo: number;
  timestamps: readonly number[];
}

export function comboMultiplier(combo: number): number {
  return combo >= 50 ? 4 : combo >= 25 ? 3 : combo >= 10 ? 2 : 1;
}

export function recordGameStroke(current: GameFeedback, correct: boolean, timestamp: number): GameFeedback {
  const combo = correct ? current.combo + 1 : 0;
  const previous = current.timestamps.at(-1);
  const timestamps = !correct ? [] : previous === undefined || timestamp - previous > 3000
    ? [timestamp]
    : [...current.timestamps, timestamp].slice(-9);
  return { combo, bestCombo: Math.max(current.bestCombo, combo), timestamps };
}

export function rhythmConsistency(timestamps: readonly number[]): number {
  if (timestamps.length < 4) return 0;
  const intervals = timestamps.slice(1).map((time, index) => Math.max(1, time - timestamps[index]));
  const average = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
  const deviation = intervals.reduce((sum, interval) => sum + Math.abs(interval - average), 0) / intervals.length;
  return Math.round(Math.max(0, 1 - deviation / average) * 100);
}
