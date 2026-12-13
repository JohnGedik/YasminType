import { AZERBAIJANI_LEVELS, LEVELS, SPANISH_LEVELS, TURKISH_LEVELS } from "./levelConfig.ts";
import { DEFAULT_PROGRESS } from "./progress.ts";
import type { AppLocale, UserProgress } from "./types";

export type ProgressByLocale = Record<AppLocale, UserProgress>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function integer(value: unknown, min: number, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= min && value <= max;
}

function accuracy(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;
}

function dateKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function isValidProgress(value: unknown, levelCount: number): value is UserProgress {
  if (!isRecord(value) || value.version !== 1 ||
    !integer(value.unlockedLevel, 1, levelCount) ||
    !integer(value.completedSessions, 0) || !integer(value.totalWpm, 0) ||
    !integer(value.currentStreak, 0) || !integer(value.longestStreak, 0) ||
    value.currentStreak > value.longestStreak ||
    !(value.lastPracticeDate === null || dateKey(value.lastPracticeDate)) ||
    !Array.isArray(value.masteredLevels) || !Array.isArray(value.recentLessons) ||
    !isRecord(value.bestByLevel)) return false;

  const unlocked = value.unlockedLevel;
  if (!value.masteredLevels.every((id: unknown) => integer(id, 1, unlocked)) ||
    new Set(value.masteredLevels).size !== value.masteredLevels.length ||
    value.recentLessons.length > 5) return false;

  if (!Object.entries(value.bestByLevel).every(([key, best]) =>
    /^[1-9]\d*$/.test(key) && integer(Number(key), 1, levelCount) && isRecord(best) &&
    integer(best.wpm, 0) && accuracy(best.accuracy) && integer(best.attempts, 1),
  )) return false;

  return value.recentLessons.every((lesson: unknown) =>
    isRecord(lesson) && integer(lesson.levelId, 1, levelCount) &&
    integer(lesson.wpm, 0) && accuracy(lesson.accuracy) &&
    integer(lesson.errors, 0) && typeof lesson.passed === "boolean" && dateKey(lesson.date),
  );
}

export function isProgressByLocale(value: unknown): value is ProgressByLocale {
  return isRecord(value) &&
    isValidProgress(value.en, LEVELS.length) &&
    isValidProgress(value.tr, TURKISH_LEVELS.length) &&
    isValidProgress(value.az, AZERBAIJANI_LEVELS.length) &&
    isValidProgress(value.es, SPANISH_LEVELS.length);
}

export function readProgressByLocale(value: unknown): ProgressByLocale {
  if (!isRecord(value) || !isValidProgress(value.en, LEVELS.length) || !isValidProgress(value.tr, TURKISH_LEVELS.length)) {
    throw new Error("Invalid progress");
  }
  const fresh = () => ({ ...DEFAULT_PROGRESS, bestByLevel: {}, masteredLevels: [], recentLessons: [] });
  const az = Object.hasOwn(value, "az")
    ? (isValidProgress(value.az, AZERBAIJANI_LEVELS.length) ? value.az : null)
    : fresh();
  if (az === null) throw new Error("Invalid Azerbaijani progress");
  const es = Object.hasOwn(value, "es")
    ? (isValidProgress(value.es, SPANISH_LEVELS.length) ? value.es : null)
    : fresh();
  if (es === null) throw new Error("Invalid Spanish progress");
  return { en: value.en, tr: value.tr, az, es };
}

export function createBackup(progress: ProgressByLocale): string {
  return JSON.stringify({ app: "YasminType", version: 1, progress }, null, 2);
}

export function parseBackup(text: string): ProgressByLocale {
  const value: unknown = JSON.parse(text);
  if (!isRecord(value) || value.app !== "YasminType" || value.version !== 1) {
    throw new Error("Invalid YasminType backup");
  }
  return readProgressByLocale(value.progress);
}
