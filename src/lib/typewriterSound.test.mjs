import test from "node:test";
import assert from "node:assert/strict";
import { createAmbientSamples, createTypewriterSamples } from "./typewriterSound.ts";

test("typewriter sounds are short, non-silent, bounded and different for errors", () => {
  const correct = createTypewriterSamples(48000, true);
  const incorrect = createTypewriterSamples(48000, false);
  assert.equal(correct.length, 4560);
  assert.ok(correct.some((sample) => Math.abs(sample) > 0.01));
  assert.ok(correct.every((sample) => Math.abs(sample) <= 0.1));
  assert.notDeepEqual(correct, incorrect);
  assert.ok(Math.abs(correct.at(-1)) < 0.001);
});

test("garden ambience is a quiet, finite loop with silent boundaries", () => {
  for (const rate of [44100, 48000]) {
    const samples = createAmbientSamples(rate);
    assert.equal(samples.length, rate * 4);
    assert.ok(samples.some((sample) => Math.abs(sample) > 0.01));
    assert.ok(samples.every((sample) => Number.isFinite(sample) && Math.abs(sample) <= 0.07));
    assert.equal(samples[0], 0);
    assert.ok(Math.abs(samples.at(-1)) < 0.000001);
  }
});
