import test from "node:test";
import assert from "node:assert/strict";
import { createBackup, parseBackup, readProgressByLocale } from "./backup.ts";
import { DEFAULT_PROGRESS, recordLesson } from "./progress.ts";
import { AZERBAIJANI_LEVELS, FILIPINO_LEVELS, INDONESIAN_LEVELS, LEVELS, MALAY_LEVELS, SPANISH_LEVELS, TURKISH_LEVELS } from "./levelConfig.ts";

test("backups round trip all languages and reject malformed or out-of-range data", () => {
  const progress = {
    en: recordLesson(DEFAULT_PROGRESS, 1, { wpm: 24, accuracy: 98.23, errors: 2, passed: true }, new Date(2026, 0, 4)),
    tr: DEFAULT_PROGRESS,
    az: recordLesson(DEFAULT_PROGRESS, 1, { wpm: 25, accuracy: 100, errors: 0, passed: true }, new Date(2026, 0, 5)),
    es: DEFAULT_PROGRESS,
    id: recordLesson(DEFAULT_PROGRESS, 1, { wpm: 24, accuracy: 98, errors: 1, passed: true }, new Date(2026, 0, 5)),
    ms: recordLesson(DEFAULT_PROGRESS, 1, { wpm: 25, accuracy: 99, errors: 1, passed: true }, new Date(2026, 0, 5)),
    fil: recordLesson(DEFAULT_PROGRESS, 1, { wpm: 26, accuracy: 100, errors: 0, passed: true }, new Date(2026, 0, 5)),
  };
  assert.deepEqual(parseBackup(createBackup(progress)), progress);
  for (const mutate of [
    (backup) => { backup.progress.en.unlockedLevel = 999; },
    (backup) => { backup.progress.en.recentLessons[0].date = "2026-02-31"; },
    (backup) => { backup.progress.en.bestByLevel["1"].accuracy = -1; },
    (backup) => { backup.progress.tr.currentStreak = -1; },
    (backup) => { delete backup.progress.tr; },
    (backup) => { backup.progress.az.unlockedLevel = 100; },
    (backup) => { backup.progress.az = null; },
    (backup) => { backup.progress.id = null; },
    (backup) => { backup.progress.ms.unlockedLevel = 999; },
    (backup) => { backup.progress.fil = {}; },
  ]) {
    const backup = JSON.parse(createBackup(progress));
    mutate(backup);
    assert.throws(() => parseBackup(JSON.stringify(backup)));
  }
  assert.throws(() => parseBackup("not JSON"));
});

test("legacy backups and cloud rows initialize missing later languages", () => {
  const legacy = { en: DEFAULT_PROGRESS, tr: DEFAULT_PROGRESS };
  const upgraded = readProgressByLocale(legacy);
  assert.deepEqual(upgraded, { ...legacy, az: DEFAULT_PROGRESS, es: DEFAULT_PROGRESS, id: DEFAULT_PROGRESS, ms: DEFAULT_PROGRESS, fil: DEFAULT_PROGRESS });
  assert.deepEqual(parseBackup(JSON.stringify({ app: "YasminType", version: 1, progress: legacy })), upgraded);
  assert.throws(() => readProgressByLocale({ ...legacy, az: {} }));
  assert.throws(() => readProgressByLocale({ ...legacy, az: undefined }));
});

test("practice-ahead attempts round trip through backups and cloud validation without unlocking lessons", () => {
  const failed = { wpm: 12, accuracy: 80, errors: 5, passed: false };
  const progress = Object.fromEntries([
    ["en", LEVELS], ["tr", TURKISH_LEVELS], ["az", AZERBAIJANI_LEVELS], ["es", SPANISH_LEVELS],
    ["id", INDONESIAN_LEVELS], ["ms", MALAY_LEVELS], ["fil", FILIPINO_LEVELS],
  ].map(([locale, levels]) => [locale, recordLesson(DEFAULT_PROGRESS, levels.length, failed, new Date(2026, 0, 5), levels.length)]));
  assert.deepEqual(parseBackup(createBackup(progress)), progress);
  assert.deepEqual(readProgressByLocale(progress), progress);
  assert.equal(progress.en.unlockedLevel, 1);
  assert.deepEqual(progress.en.masteredLevels, []);
  const invalidBest = structuredClone(progress);
  invalidBest.en.bestByLevel[LEVELS.length + 1] = { wpm: 12, accuracy: 80, attempts: 1 };
  assert.throws(() => readProgressByLocale(invalidBest));
  const invalidRecent = structuredClone(progress);
  invalidRecent.es.recentLessons[0].levelId = SPANISH_LEVELS.length + 1;
  assert.throws(() => readProgressByLocale(invalidRecent));
});
