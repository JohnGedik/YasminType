import test from "node:test";
import assert from "node:assert/strict";
import { addPracticeTime, readCheckpoint, readDailyPractice } from "./practiceSession.ts";
import { createDrill, getLevels, LEVELS } from "./levelConfig.ts";

const checkpoint = {
  version: 1, levelId: 2, text: "df jk",
  results: [{ char: "d", correct: true }, { char: "x", correct: false }],
  attempts: 3, correctAttempts: 2, mistakeCounts: { f: 1 },
  focusKeys: ["d"], elapsedSeconds: 12.25,
};

test("unfinished lessons retain their exact position, corrected attempts, focus keys, and active time", () => {
  assert.deepEqual(readCheckpoint(JSON.stringify(checkpoint), "en", LEVELS.length), checkpoint);
  assert.equal(readCheckpoint(null, "en", LEVELS.length), null);
});

test("saved lessons reject out-of-range levels, unsupported text, and inconsistent scoring", () => {
  for (const invalid of [
    { ...checkpoint, levelId: LEVELS.length + 1 },
    { ...checkpoint, text: "qq jk" },
    { ...checkpoint, correctAttempts: 3 },
    { ...checkpoint, elapsedSeconds: -1 },
    { ...checkpoint, results: [{ char: "d", correct: false }] },
    { ...checkpoint, focusKeys: ["q"] },
  ]) assert.throws(() => readCheckpoint(JSON.stringify(invalid), "en", LEVELS.length));
  assert.throws(() => readCheckpoint("{", "en", LEVELS.length));
});

test("checkpoints accept generated drills in every language, including whole-word overshoot", () => {
  for (const locale of ["en", "tr", "az", "es", "id", "ms", "fil"]) {
    for (const level of getLevels(locale)) {
      const text = createDrill(level, () => 0.6);
      const saved = { ...checkpoint, levelId: level.id, text, results: [], attempts: 0,
        correctAttempts: 0, mistakeCounts: {}, focusKeys: [], elapsedSeconds: 0 };
      assert.equal(readCheckpoint(JSON.stringify(saved), locale, getLevels(locale).length).text, text);
    }
  }
});

test("daily practice blooms at exactly five active minutes and persists without exceeding the goal", () => {
  const now = new Date(2026, 0, 5, 12).getTime();
  const before = { date: "2026-01-05", seconds: 299 };
  assert.equal(addPracticeTime(before, now, now + 999).seconds, 299.999);
  const complete = addPracticeTime(before, now, now + 1000);
  assert.equal(complete.seconds, 300);
  assert.deepEqual(readDailyPractice(JSON.stringify(complete), new Date(now)), complete);
  assert.equal(addPracticeTime(complete, now, now + 60_000).seconds, 300);
  assert.equal(addPracticeTime(before, now, now - 1000).seconds, 299);
});

test("daily practice resets at local midnight and counts only time belonging to the new day", () => {
  const from = new Date(2026, 0, 5, 23, 59, 59);
  const to = new Date(2026, 0, 6, 0, 0, 2);
  const previous = { date: "2026-01-05", seconds: 150 };
  assert.deepEqual(addPracticeTime(previous, from.getTime(), to.getTime()), { date: "2026-01-06", seconds: 2 });
  assert.deepEqual(readDailyPractice(JSON.stringify(previous), to), { date: "2026-01-06", seconds: 0 });
  assert.throws(() => readDailyPractice(JSON.stringify({ ...previous, seconds: 301 }), from));
});
