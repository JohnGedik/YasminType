import type { AppLocale } from "./types";
import { normalizeKey } from "./locale.ts";

export type FingerZone =
  | "left-pinky" | "left-ring" | "left-middle" | "left-index" | "left-thumb"
  | "right-thumb" | "right-index" | "right-middle" | "right-ring" | "right-pinky";

const FINGER_ZONES: Record<string, FingerZone> = {
  "`": "left-pinky", "1": "left-pinky", q: "left-pinky", a: "left-pinky", z: "left-pinky",
  "2": "left-ring", w: "left-ring", s: "left-ring", x: "left-ring",
  "3": "left-middle", e: "left-middle", d: "left-middle", c: "left-middle",
  "4": "left-index", "5": "left-index", r: "left-index", t: "left-index", f: "left-index", g: "left-index", v: "left-index", b: "left-index",
  "6": "right-index", "7": "right-index", y: "right-index", u: "right-index", h: "right-index", j: "right-index", n: "right-index", m: "right-index",
  "8": "right-middle", i: "right-middle", k: "right-middle", ",": "right-middle",
  "9": "right-ring", o: "right-ring", l: "right-ring", ".": "right-ring",
  "0": "right-pinky", p: "right-pinky", ";": "right-pinky", "/": "right-pinky", "-": "right-pinky", "=": "right-pinky", "[": "right-pinky", "]": "right-pinky",
  "ı": "right-middle", "ğ": "right-pinky", "ü": "right-pinky", "ş": "right-pinky", "ö": "right-middle", "ç": "right-ring", "*": "right-pinky", "<": "left-pinky",
  " ": "right-thumb",
};

const FINGER_ZONE_OVERRIDES: Partial<Record<AppLocale, Record<string, FingerZone>>> = {
  az: { ü: "left-ring", ı: "right-pinky", ə: "right-pinky", ö: "right-pinky", ç: "right-middle", ş: "right-ring", ".": "right-pinky" },
  tr: { i: "right-pinky", ",": "right-pinky" },
  es: { "º": "left-pinky", "'": "right-pinky", "¡": "right-pinky", "+": "right-pinky", "´": "right-pinky", ">": "left-pinky", ç: "right-pinky", ñ: "right-pinky", á: "left-pinky", é: "left-middle", í: "right-middle", ó: "right-ring", ú: "right-index", ü: "right-index" },
  fil: { ñ: "right-index" },
};

export function getFingerZone(key: string | undefined, locale: AppLocale): FingerZone | undefined {
  if (key === undefined) return undefined;
  const normalized = normalizeKey(key, locale);
  return FINGER_ZONE_OVERRIDES[locale]?.[normalized] ?? FINGER_ZONES[normalized];
}

const QWERTY_ROWS = [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";"],
    ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
  ] as const;

export const KEYBOARD_ROWS: Record<AppLocale, readonly (readonly string[])[]> = {
  en: QWERTY_ROWS,
  id: QWERTY_ROWS,
  ms: QWERTY_ROWS,
  fil: QWERTY_ROWS,
  tr: [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "*", "-"],
    ["q", "w", "e", "r", "t", "y", "u", "ı", "o", "p", "ğ", "ü"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ş", "i", ","],
    ["<", "z", "x", "c", "v", "b", "n", "m", "ö", "ç", "."],
  ],
  az: [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
    ["q", "ü", "e", "r", "t", "y", "u", "i", "o", "p", "ö", "ğ"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ı", "ə"],
    ["z", "x", "c", "v", "b", "n", "m", "ç", "ş", "."],
  ],
  es: [
    ["º", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "'", "¡"],
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "`", "+"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ñ", "´", "ç"],
    ["<", ">", "z", "x", "c", "v", "b", "n", "m", ",", ".", "-", "á", "é", "í", "ó", "ú", "ü"],
  ],
};
