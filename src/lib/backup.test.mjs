import test from "node:test";
import assert from "node:assert/strict";
import { createBackup, parseBackup, readProgressByLocale } from "./backup.ts";
import { DEFAULT_PROGRESS, recordLesson } from "./progress.ts";

test("backups round trip all languages and reject malformed or out-of-range data", () => {
  const progress = {
    en: recordLesson(DEFAULT_PROGRESS, 1, { wpm: 24, accuracy: 98.23, errors: 2, passed: true }, new Date(2026, 0, 4)),
    tr: DEFAULT_PROGRESS,
    az: recordLesson(DEFAULT_PROGRESS, 1, { wpm: 25, accuracy: 100, errors: 0, passed: true }, new Date(2026, 0, 5)),
    es: DEFAULT_PROGRESS,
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
  ]) {
    const backup = JSON.parse(createBackup(progress));
    mutate(backup);
    assert.throws(() => parseBackup(JSON.stringify(backup)));
  }
  assert.throws(() => parseBackup("not JSON"));
});

test("legacy backups and cloud rows retain English/Turkish and initialize only missing Azerbaijani progress", () => {
  const legacy = { en: DEFAULT_PROGRESS, tr: DEFAULT_PROGRESS };
  const upgraded = readProgressByLocale(legacy);
  assert.deepEqual(upgraded, { ...legacy, az: DEFAULT_PROGRESS, es: DEFAULT_PROGRESS });
  assert.deepEqual(parseBackup(JSON.stringify({ app: "YasminType", version: 1, progress: legacy })), upgraded);
  assert.throws(() => readProgressByLocale({ ...legacy, az: {} }));
  assert.throws(() => readProgressByLocale({ ...legacy, az: undefined }));
});
