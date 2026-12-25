import test from "node:test";
import assert from "node:assert/strict";
import { emptyProgress, needsProgressChoice, sameProgress } from "./cloudProgress.ts";

test("sync requires a choice before copying a nonempty device to another account", () => {
  const local = emptyProgress();
  local.en.completedSessions = 1;
  assert.equal(needsProgressChoice(local, null), true);
  assert.equal(needsProgressChoice(local, emptyProgress()), true);
  assert.equal(needsProgressChoice(local, structuredClone(local)), false);
  assert.equal(needsProgressChoice(emptyProgress(), local), false);
});

test("new language progress participates independently in cloud conflicts", () => {
  for (const locale of ["id", "ms", "fil"]) {
    const local = emptyProgress();
    const remote = emptyProgress();
    local[locale].completedSessions = 1;
    assert.equal(needsProgressChoice(local, remote), true);
    assert.equal(sameProgress(local, remote), false);
  }
});

test("progress comparison ignores object key ordering", () => {
  const left = emptyProgress();
  const right = emptyProgress();
  left.en.bestByLevel = { 1: { wpm: 10, accuracy: 90, attempts: 1 } };
  right.en.bestByLevel = { 1: { attempts: 1, accuracy: 90, wpm: 10 } };
  assert.equal(sameProgress(left, right), true);
});

test("Azerbaijani progress participates in cloud conflicts independently", () => {
  const local = emptyProgress();
  const remote = emptyProgress();
  local.az.completedSessions = 1;
  assert.equal(needsProgressChoice(local, remote), true);
  assert.equal(sameProgress(local, remote), false);
  assert.deepEqual(local.en, remote.en);
  assert.deepEqual(local.tr, remote.tr);
});
