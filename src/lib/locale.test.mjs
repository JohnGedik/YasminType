import test from "node:test";
import assert from "node:assert/strict";
import { normalizeKey, resolveLocale } from "./locale.ts";

test("browser language selects Turkish or falls back to English", () => {
  assert.equal(resolveLocale(null, "tr"), "tr");
  assert.equal(resolveLocale(null, "tr-TR"), "tr");
  assert.equal(resolveLocale(null, "TR-cy"), "tr");
  assert.equal(resolveLocale(null, "en-US"), "en");
  assert.equal(resolveLocale(null, "fr"), "en");
  assert.equal(resolveLocale("invalid", "tr-TR"), "tr");
});

test("an explicit language choice overrides the browser language", () => {
  assert.equal(resolveLocale("en", "tr-TR"), "en");
  assert.equal(resolveLocale("tr", "en-US"), "tr");
});

test("Turkish casing distinguishes dotted and dotless I", () => {
  assert.equal(normalizeKey("I", "tr"), "ı");
  assert.equal(normalizeKey("İ", "tr"), "i");
  assert.notEqual(normalizeKey("I", "tr"), normalizeKey("i", "tr"));
  assert.equal(normalizeKey("Ş", "tr"), "ş");
  assert.equal(normalizeKey("I", "en"), "i");
});
