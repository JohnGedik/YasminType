import test from "node:test";
import assert from "node:assert/strict";
import { comboMultiplier, recordGameStroke, rhythmConsistency } from "./gameFeedback.ts";

test("combos reward correct attempts, reset on mistakes, and preserve the best run", () => {
  let state = { combo: 0, bestCombo: 0, timestamps: [] };
  for (let index = 1; index <= 50; index++) state = recordGameStroke(state, true, index * 200);
  assert.equal(state.combo, 50);
  assert.equal(comboMultiplier(state.combo), 4);
  assert.equal(state.timestamps.length, 9);
  state = recordGameStroke(state, false, 10200);
  assert.deepEqual(state, { combo: 0, bestCombo: 50, timestamps: [] });
  assert.equal(comboMultiplier(9), 1);
  assert.equal(comboMultiplier(10), 2);
  assert.equal(comboMultiplier(24), 2);
  assert.equal(comboMultiplier(25), 3);
});

test("rhythm rewards consistency rather than speed and starts fresh after inactivity", () => {
  assert.equal(rhythmConsistency([0, 200, 400, 600]), 100);
  assert.equal(rhythmConsistency([0, 1000, 2000, 3000]), 100);
  assert.ok(rhythmConsistency([0, 100, 800, 900]) < 50);
  assert.equal(rhythmConsistency([0, 200]), 0);
  const next = recordGameStroke({ combo: 4, bestCombo: 4, timestamps: [0, 200, 400, 600] }, true, 4000);
  assert.deepEqual(next.timestamps, [4000]);
  assert.equal(rhythmConsistency(next.timestamps), 0);
});
