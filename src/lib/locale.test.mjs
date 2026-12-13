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
  assert.equal(resolveLocale("az", "tr-TR"), "az");
});

test("Azerbaijani browser locale and casing include dotted/dotless I and schwa", () => {
  for (const language of ["az", "az-AZ", "az-Latn-AZ"]) assert.equal(resolveLocale(null, language), "az");
  assert.equal(resolveLocale("en", "az-AZ"), "en");
  assert.equal(normalizeKey("I", "az"), "ı");
  assert.equal(normalizeKey("İ", "az"), "i");
  assert.equal(normalizeKey("Ə", "az"), "ə");
  assert.notEqual(normalizeKey("I", "az"), normalizeKey("i", "az"));
});

test("Turkish casing distinguishes dotted and dotless I", () => {
  assert.equal(normalizeKey("I", "tr"), "ı");
  assert.equal(normalizeKey("İ", "tr"), "i");
  assert.notEqual(normalizeKey("I", "tr"), normalizeKey("i", "tr"));
  assert.equal(normalizeKey("Ş", "tr"), "ş");
  assert.equal(normalizeKey("I", "en"), "i");
});
