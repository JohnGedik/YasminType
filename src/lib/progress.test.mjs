import test from "node:test";
import assert from "node:assert/strict";
import { activeStreak, DEFAULT_PROGRESS, parseStoredProgress, recordLesson } from "./progress.ts";
import { AZERBAIJANI_LEVELS, LEVELS, SPANISH_LEVELS, TURKISH_LEVELS } from "./levelConfig.ts";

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

test("passing a level ahead earns only that lesson's mastery, including after reload", () => {
  for (const levels of [LEVELS, TURKISH_LEVELS, AZERBAIJANI_LEVELS, SPANISH_LEVELS]) {
    for (const id of [5, levels.length]) {
      const next = recordLesson(DEFAULT_PROGRESS, id, passed, new Date(2026, 11, 12), levels.length);
      assert.deepEqual(next.masteredLevels, [id]);
      assert.equal(next.unlockedLevel, Math.min(levels.length, id + 1));
      assert.deepEqual(parseStoredProgress(JSON.stringify(next), levels.length).masteredLevels, [id]);
    }
  }
});

test("a failed practice-ahead lesson records the attempt without earning mastery", () => {
  const next = recordLesson(DEFAULT_PROGRESS, 5, { ...passed, passed: false, accuracy: 80 }, new Date(2026, 11, 12));
  assert.equal(next.unlockedLevel, 1);
  assert.deepEqual(next.masteredLevels, []);
  const restored = parseStoredProgress(JSON.stringify(next));
  assert.deepEqual(restored.masteredLevels, []);
  assert.equal(restored.recentLessons[0].levelId, 5);
  assert.equal(restored.bestByLevel[5].attempts, 1);
});
