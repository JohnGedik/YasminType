import test from "node:test";
import assert from "node:assert/strict";
import { activeStreak, DEFAULT_PROGRESS, parseStoredProgress, recordLesson } from "./progress.ts";
import { LEVELS, TURKISH_LEVELS } from "./levelConfig.ts";

const passed = { wpm: 30, accuracy: 98, errors: 2, elapsedSeconds: 30, passed: true };

test("old progress retains unlocks and infers previously mastered levels", () => {
  const progress = parseStoredProgress(JSON.stringify({
    version: 1,
    unlockedLevel: 3,
    bestByLevel: { 1: { wpm: 25, accuracy: 98, attempts: 2 } },
    completedSessions: 2,
    totalWpm: 40,
    currentStreak: 1,
    longestStreak: 1,
    lastPracticeDate: "2026-12-10",
  }));
  assert.deepEqual(progress.masteredLevels, [1, 2]);
  assert.deepEqual(progress.recentLessons, []);
  assert.equal(progress.bestByLevel[1].wpm, 25);
});

test("mastery includes the final level only after passing it and recent history stays bounded", () => {
  let progress = {
    ...DEFAULT_PROGRESS,
    unlockedLevel: LEVELS.length,
    masteredLevels: Array.from({ length: LEVELS.length - 1 }, (_, index) => index + 1),
  };
  assert.equal(progress.masteredLevels.length, LEVELS.length - 1);
  for (let day = 1; day <= 6; day += 1) {
    progress = recordLesson(progress, LEVELS.length, passed, new Date(2026, 11, day));
  }
  assert.equal(progress.masteredLevels.length, LEVELS.length);
  assert.equal(progress.recentLessons.length, 5);
  assert.equal(progress.recentLessons[0].date, "2026-12-06");
  assert.equal(progress.currentStreak, 6);
});

test("streak remains active today or yesterday and expires after a missed day", () => {
  const progress = recordLesson(DEFAULT_PROGRESS, 1, passed, new Date(2026, 11, 10));
  assert.equal(activeStreak(progress, new Date(2026, 11, 10)), 1);
  assert.equal(activeStreak(progress, new Date(2026, 11, 11)), 1);
  assert.equal(activeStreak(progress, new Date(2026, 11, 12)), 0);
  assert.equal(recordLesson(progress, 1, passed, new Date(2026, 11, 12)).currentStreak, 1);
});

test("Turkish progress can unlock and restore all Turkish levels", () => {
  const levelCount = TURKISH_LEVELS.length;
  const progress = { ...DEFAULT_PROGRESS, unlockedLevel: levelCount - 1 };
  const next = recordLesson(progress, levelCount - 1, passed, new Date(2026, 11, 12), levelCount);
  assert.equal(next.unlockedLevel, levelCount);
  const restored = parseStoredProgress(JSON.stringify(next), levelCount);
  assert.equal(restored.unlockedLevel, levelCount);
  assert.equal(restored.recentLessons[0].levelId, levelCount - 1);
});
