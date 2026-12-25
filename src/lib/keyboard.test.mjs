import test from "node:test";
import assert from "node:assert/strict";
import { getFingerZone, KEYBOARD_ROWS } from "./keyboard.ts";

test("every displayed key and space has a suggested finger in each layout", () => {
  for (const [locale, rows] of Object.entries(KEYBOARD_ROWS)) {
    for (const key of [...rows.flat(), " "]) {
      assert.ok(getFingerZone(key, locale), `${locale}: ${key}`);
    }
  }
});

test("finger guidance respects layout, casing, and unsupported keys", () => {
  assert.equal(getFingerZone("F", "en"), "left-index");
  assert.equal(getFingerZone("J", "en"), "right-index");
  assert.equal(getFingerZone(" ", "en"), "right-thumb");
  assert.equal(getFingerZone("İ", "tr"), "right-pinky");
  assert.equal(getFingerZone("I", "tr"), "right-middle");
  assert.equal(getFingerZone("Ü", "az"), "left-ring");
  assert.equal(getFingerZone("Ç", "es"), "right-pinky");
  assert.equal(getFingerZone("Ú", "es"), "right-index");
  assert.equal(getFingerZone("Ñ", "fil"), "right-index");
  assert.equal(getFingerZone("?", "en"), undefined);
  assert.equal(getFingerZone(undefined, "en"), undefined);
});
