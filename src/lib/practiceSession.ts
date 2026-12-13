import { getLevel } from "./levelConfig.ts";
import { normalizeKey } from "./locale.ts";
import { localDateKey } from "./progress.ts";
import type { AppLocale, CharacterResult } from "./types";

export const DAILY_PRACTICE_KEY = "yasmintype.practice.daily";
export const FOCUS_MODE_KEY = "yasmintype.practice.focus";
export const DAILY_GOAL_SECONDS = 300;
export const checkpointKey = (locale: AppLocale) => `yasmintype.practice.resume.${locale}`;

export interface PracticeCheckpoint {
  version: 1;
  levelId: number;
  text: string;
  results: CharacterResult[];
  attempts: number;
  correctAttempts: number;
  mistakeCounts: Record<string, number>;
  focusKeys: string[];
  elapsedSeconds: number;
}

export interface DailyPractice {
  date: string;
  seconds: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const count = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

export function readCheckpoint(raw: string | null, locale: AppLocale, levelCount: number): PracticeCheckpoint | null {
  if (raw === null) return null;
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value) || value.version !== 1 || !count(value.levelId) ||
    value.levelId < 1 || value.levelId > levelCount) throw new Error("Invalid saved lesson");
  const level = getLevel(value.levelId, locale);
  if (typeof value.text !== "string" || !value.text.length ||
    !Array.from(value.text).every(key => key === " " || level.unlockedKeys.includes(key)) ||
    !Array.isArray(value.results) || value.results.length >= value.text.length ||
    !count(value.attempts) || value.attempts < value.results.length ||
    !count(value.correctAttempts) || value.correctAttempts > value.attempts ||
    !isRecord(value.mistakeCounts) || !Array.isArray(value.focusKeys) ||
    !value.focusKeys.every((key: unknown): key is string => typeof key === "string" && (key === " " || level.unlockedKeys.includes(key))) ||
    typeof value.elapsedSeconds !== "number" || !Number.isFinite(value.elapsedSeconds) ||
    value.elapsedSeconds < 0) throw new Error("Invalid saved lesson");
  const text = value.text;
  if (!value.results.every((result: unknown, index: number): result is CharacterResult =>
    isRecord(result) && typeof result.char === "string" && result.char.length === 1 &&
    typeof result.correct === "boolean" &&
    result.correct === (normalizeKey(result.char, locale) === normalizeKey(text[index], locale)),
  )) throw new Error("Invalid saved keystrokes");
  const results = value.results;
  const mistakeCounts: Record<string, number> = {};
  for (const [key, errors] of Object.entries(value.mistakeCounts)) {
    if (!(key === " " || level.unlockedKeys.includes(key)) || !count(errors)) throw new Error("Invalid saved mistakes");
    mistakeCounts[key] = errors;
  }
  if (results.filter(result => result.correct).length > value.correctAttempts ||
    Object.values(mistakeCounts).reduce((sum, errors) => sum + errors, 0) !== value.attempts - value.correctAttempts) {
    throw new Error("Inconsistent saved attempts");
  }
  return {
    version: 1, levelId: value.levelId, text, results,
    attempts: value.attempts, correctAttempts: value.correctAttempts, mistakeCounts,
    focusKeys: value.focusKeys, elapsedSeconds: value.elapsedSeconds,
  };
}

export function readDailyPractice(raw: string | null, now = new Date()): DailyPractice {
  const fresh = { date: localDateKey(now), seconds: 0 };
  if (raw === null) return fresh;
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value) || typeof value.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value.date) ||
    typeof value.seconds !== "number" || !Number.isFinite(value.seconds) ||
    value.seconds < 0 || value.seconds > DAILY_GOAL_SECONDS) throw new Error("Invalid daily practice time");
  return value.date === fresh.date ? { date: value.date, seconds: value.seconds } : fresh;
}

export function addPracticeTime(current: DailyPractice, from: number, to: number): DailyPractice {
  const date = new Date(to);
  const today = localDateKey(date);
  const midnight = new Date(date);
  midnight.setHours(0, 0, 0, 0);
  const seconds = Math.max(0, to - Math.max(from, midnight.getTime())) / 1000;
  return {
    date: today,
    seconds: Math.min(DAILY_GOAL_SECONDS, (current.date === today ? current.seconds : 0) + seconds),
  };
}
