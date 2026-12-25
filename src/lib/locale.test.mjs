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

test("Spanish browser locale is resolved to Spanish", () => {
  assert.equal(resolveLocale(null, "es"), "es");
  assert.equal(resolveLocale(null, "es-MX"), "es");
  assert.equal(resolveLocale("tr", "es-ES"), "tr");
});

test("Indonesian, Malay, Filipino and Tagalog browser locales resolve correctly", () => {
  for (const [language, expected] of [["id-ID", "id"], ["ms-MY", "ms"], ["fil-PH", "fil"], ["tl-PH", "fil"]]) {
    assert.equal(resolveLocale(null, language), expected);
    assert.equal(resolveLocale(expected, "en-US"), expected);
  }
});

test("unsupported or missing browser languages fall back to English", () => {
  for (const language of ["", "de", "de-DE", "fr-FR", "it-IT", "pt-BR", "invalid"]) {
    assert.equal(resolveLocale(null, language), "en");
  }
  assert.equal(resolveLocale("invalid", ""), "en");
  assert.equal(resolveLocale(null, "de-DE,es-MX"), "en");
  assert.equal(resolveLocale(null, "en-US"), "en");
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
