import type { CharacterResult, LessonResult } from "./types";

export function calculateLessonResult(
  results: CharacterResult[],
  correctAttempts: number,
  attempts: number,
  elapsedSeconds: number,
  targetWpm: number,
): LessonResult {
  const correctCharacters = results.filter((result) => result.correct).length;
  const rawWpm = (correctCharacters / 5) / (Math.max(elapsedSeconds, 1) / 60);
  const rawAccuracy = attempts === 0 ? 100 : (correctAttempts / attempts) * 100;

  return {
    wpm: Math.floor(rawWpm),
    accuracy: Math.floor(rawAccuracy * 100) / 100,
    errors: attempts - correctAttempts,
    elapsedSeconds,
    passed: rawAccuracy >= 95 && rawWpm >= targetWpm,
  };
}
