import test from "node:test";
import assert from "node:assert/strict";
import { createTypewriterSamples } from "./typewriterSound.ts";

test("typewriter sounds are short, non-silent, bounded and different for errors", () => {
  const correct = createTypewriterSamples(48000, true);
  const incorrect = createTypewriterSamples(48000, false);
  assert.equal(correct.length, 4560);
  assert.ok(correct.some((sample) => Math.abs(sample) > 0.01));
  assert.ok(correct.every((sample) => Math.abs(sample) <= 0.1));
  assert.notDeepEqual(correct, incorrect);
  assert.ok(Math.abs(correct.at(-1)) < 0.001);
});
