import test from "node:test";
import assert from "node:assert/strict";
import { calculateLessonResult } from "./scoring.ts";

test("corrected characters do not inflate WPM, but mistakes remain in accuracy", () => {
  const results = Array.from({ length: 10 }, () => ({ char: "f", correct: true }));
  const result = calculateLessonResult(results, 20, 22, 12, 20);
  assert.equal(result.wpm, 10);
  assert.equal(result.accuracy, 90.9);
  assert.equal(result.errors, 2);
  assert.equal(result.passed, false);
});

test("mastery checks the exact thresholds, not rounded display values", () => {
  const results = Array.from({ length: 10 }, () => ({ char: "f", correct: true }));
  const belowAccuracy = calculateLessonResult(results, 189, 199, 6, 20);
  assert.equal(belowAccuracy.accuracy, 94.97);
  assert.equal(belowAccuracy.passed, false);
  const belowWpm = calculateLessonResult(results, 19, 20, 6.01, 20);
  assert.equal(belowWpm.wpm, 19);
  assert.equal(belowWpm.passed, false);
  assert.equal(calculateLessonResult(results, 19, 20, 6, 20).passed, true);
});
