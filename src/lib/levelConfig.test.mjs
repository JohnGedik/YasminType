import test from "node:test";
import assert from "node:assert/strict";
import { AZERBAIJANI_LEVELS, createDrill, FILIPINO_LEVELS, INDONESIAN_LEVELS, LEVELS, MALAY_LEVELS, SPANISH_LEVELS, TURKISH_LEVELS } from "./levelConfig.ts";
import { KEYBOARD_ROWS } from "./keyboard.ts";

test("drills contain only unlocked keys and revisit every newly introduced key", () => {
  for (const level of [...LEVELS, ...TURKISH_LEVELS, ...AZERBAIJANI_LEVELS, ...SPANISH_LEVELS, ...INDONESIAN_LEVELS, ...MALAY_LEVELS, ...FILIPINO_LEVELS]) {
    for (let iteration = 0; iteration < 50; iteration += 1) {
      const drill = createDrill(level);
      const allowed = new Set([...level.unlockedKeys, " "]);
      assert.ok([...drill].every((key) => allowed.has(key)), `Level ${level.id} includes a locked key`);
      for (const key of level.newKeys) {
        assert.ok([...drill].filter((character) => character === key).length >= 2, `Level ${level.id} did not revisit ${key}`);
      }
      assert.ok(drill.length >= level.targetLength);
    }
  }
});

test("Turkish Q levels cover Turkish letters and only use displayed unshifted keys", () => {
  const keys = new Set(KEYBOARD_ROWS.tr.flat());
  for (const level of TURKISH_LEVELS) {
    assert.ok(level.newKeys.every((key) => keys.has(key)));
  }
  const allKeys = new Set(TURKISH_LEVELS.at(-1).unlockedKeys);
  for (const key of ["ç", "ğ", "ı", "i", "ö", "ş", "ü"]) assert.ok(allKeys.has(key), key);
  assert.deepEqual(KEYBOARD_ROWS.tr[1].slice(6, 12), ["u", "ı", "o", "p", "ğ", "ü"]);
  assert.deepEqual(KEYBOARD_ROWS.tr[2].slice(8), ["l", "ş", "i", ","]);
});

test("Turkish drills use Turkish words once their letters are unlocked", () => {
  const drill = createDrill(TURKISH_LEVELS[7], () => 0);
  assert.ok(drill.split(" ").some((token) => ["ad", "ada", "al", "as", "aşk"].includes(token)));
});

test("drills prefer unlocked real words when available", () => {
  const drill = createDrill(LEVELS[6], () => 0);
  const tokens = drill.split(" ");
  assert.ok(tokens.filter((token) => ["as", "ask", "dad", "fall", "far", "field"].includes(token)).length > tokens.length / 2);
});

test("focused drills revisit each selected unlocked key without introducing locked keys", () => {
  for (const levels of [LEVELS, TURKISH_LEVELS, AZERBAIJANI_LEVELS, SPANISH_LEVELS, INDONESIAN_LEVELS, MALAY_LEVELS, FILIPINO_LEVELS]) {
    const level = levels[7];
    const focus = [level.unlockedKeys[0], level.unlockedKeys[3]];
    const drill = createDrill(level, () => 0.3, focus);
    for (const key of focus) assert.ok([...drill].filter((char) => char === key).length >= 2);
    assert.ok([...drill].every((char) => char === " " || level.unlockedKeys.includes(char)));
  }
  const spaces = createDrill(LEVELS[0], () => 0.3, [" "]);
  assert.ok([...spaces].filter((char) => char === " ").length >= 2);
});

test("Filipino introduces ñ in its own lesson", () => {
  const level = FILIPINO_LEVELS.find((item) => item.newKeys.includes("ñ"));
  assert.ok(level);
  assert.ok(createDrill(level, () => 0).includes("ñ"));
});

test("Azerbaijani Latin Q covers the alphabet on its actual keyboard positions", () => {
  assert.deepEqual(KEYBOARD_ROWS.az[1], ["q", "ü", "e", "r", "t", "y", "u", "i", "o", "p", "ö", "ğ"]);
  assert.deepEqual(KEYBOARD_ROWS.az[2].slice(8), ["l", "ı", "ə"]);
  assert.deepEqual(KEYBOARD_ROWS.az[3].slice(7), ["ç", "ş", "."]);
  const displayed = new Set(KEYBOARD_ROWS.az.flat());
  for (const level of AZERBAIJANI_LEVELS) {
    assert.ok(level.newKeys.every((key) => displayed.has(key)));
  }
  const allKeys = new Set(AZERBAIJANI_LEVELS.at(-1).unlockedKeys);
  for (const key of "abcçdeəfgğhxıijkqlmnoöprsştuüvyz") assert.ok(allKeys.has(key), key);
  const drill = createDrill(AZERBAIJANI_LEVELS[4], () => 0);
  assert.ok(drill.split(" ").includes("əl"));
});

test("Spanish layout covers Spanish letters and drills use only unlocked keys", () => {
  const displayed = new Set(KEYBOARD_ROWS.es.flat());
  for (const level of SPANISH_LEVELS) {
    assert.ok(level.newKeys.every((key) => displayed.has(key)));
  }
  assert.ok(KEYBOARD_ROWS.es[2].includes("ñ"));
  for (const key of ["ñ", "á", "é", "í", "ó", "ú", "ü"]) {
    assert.ok(SPANISH_LEVELS.at(-1).unlockedKeys.includes(key), key);
  }
  assert.equal(createDrill(SPANISH_LEVELS[3], () => 0).length >= 80, true);
});
