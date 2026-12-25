import { LEVELS } from "./levelConfig.ts";
import type { AppLocale, LessonResult, RecentLesson, UserProgress } from "./types";

export const PROGRESS_STORAGE_KEY = "yasmintype.progress.v1";
export const TURKISH_PROGRESS_STORAGE_KEY = "yasmintype.progress.tr.v1";
export const AZERBAIJANI_PROGRESS_STORAGE_KEY = "yasmintype.progress.az.v1";
export const SPANISH_PROGRESS_STORAGE_KEY = "yasmintype.progress.es.v1";
export const PROGRESS_STORAGE_KEYS: Record<AppLocale, string> = {
  en: PROGRESS_STORAGE_KEY,
  tr: TURKISH_PROGRESS_STORAGE_KEY,
  az: AZERBAIJANI_PROGRESS_STORAGE_KEY,
  es: SPANISH_PROGRESS_STORAGE_KEY,
  id: "yasmintype.progress.id.v1",
  ms: "yasmintype.progress.ms.v1",
  fil: "yasmintype.progress.fil.v1",
};
export const THEME_STORAGE_KEY = "yasmintype.theme";
export const SOUND_STORAGE_KEY = "yasmintype.sound";
export const RECENT_LESSON_LIMIT = 5;

export const DEFAULT_PROGRESS: UserProgress = {
  version: 1,
  unlockedLevel: 1,
  bestByLevel: {},
  masteredLevels: [],
  recentLessons: [],
  completedSessions: 0,
  totalWpm: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastPracticeDate: null,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRecentLesson(value: unknown, levelCount: number): value is RecentLesson {
  return isRecord(value) &&
    Number.isInteger(value.levelId) &&
    Number(value.levelId) >= 1 &&
    Number(value.levelId) <= levelCount &&
    typeof value.wpm === "number" && Number.isFinite(value.wpm) &&
    typeof value.accuracy === "number" && Number.isFinite(value.accuracy) &&
    typeof value.errors === "number" && Number.isFinite(value.errors) &&
    typeof value.passed === "boolean" &&
    typeof value.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.date);
}

export function parseStoredProgress(value: string | null, levelCount = LEVELS.length): UserProgress {
  if (!value) return { ...DEFAULT_PROGRESS, bestByLevel: {} };

  try {
    const parsed: unknown = JSON.parse(value);
    if (!isRecord(parsed) || parsed.version !== 1) return { ...DEFAULT_PROGRESS, bestByLevel: {} };

    const unlockedLevel = Math.min(
      levelCount,
      Math.max(1, Number.isInteger(parsed.unlockedLevel) ? Number(parsed.unlockedLevel) : 1),
    );

    return {
      version: 1,
      unlockedLevel,
      masteredLevels: Array.isArray(parsed.masteredLevels)
        ? Array.from(new Set(parsed.masteredLevels.filter(
            (id: unknown): id is number =>
              typeof id === "number" && Number.isInteger(id) && id >= 1 && id <= unlockedLevel,
          ))).sort((a, b) => a - b)
        : Array.from({ length: unlockedLevel - 1 }, (_, index) => index + 1),
      recentLessons: Array.isArray(parsed.recentLessons)
        ? parsed.recentLessons.filter((item: unknown) => isRecentLesson(item, levelCount)).slice(0, RECENT_LESSON_LIMIT)
        : [],
      bestByLevel: isRecord(parsed.bestByLevel)
        ? Object.fromEntries(
            Object.entries(parsed.bestByLevel).filter(
              ([, best]) =>
                isRecord(best) &&
                typeof best.wpm === "number" &&
                typeof best.accuracy === "number" &&
                typeof best.attempts === "number",
            ),
          ) as UserProgress["bestByLevel"]
        : {},
      completedSessions:
        typeof parsed.completedSessions === "number" ? parsed.completedSessions : 0,
      totalWpm: typeof parsed.totalWpm === "number" ? parsed.totalWpm : 0,
      currentStreak: typeof parsed.currentStreak === "number" ? parsed.currentStreak : 0,
      longestStreak: typeof parsed.longestStreak === "number" ? parsed.longestStreak : 0,
      lastPracticeDate:
        typeof parsed.lastPracticeDate === "string" ? parsed.lastPracticeDate : null,
    };
  } catch {
    return { ...DEFAULT_PROGRESS, bestByLevel: {} };
  }
}

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function previousLocalDateKey(date = new Date()): string {
  const previous = new Date(date);
  previous.setDate(previous.getDate() - 1);
  return localDateKey(previous);
}

export function activeStreak(progress: UserProgress, date = new Date()): number {
  return progress.lastPracticeDate === localDateKey(date) ||
    progress.lastPracticeDate === previousLocalDateKey(date)
    ? progress.currentStreak
    : 0;
}

export function recordLesson(
  progress: UserProgress,
  levelId: number,
  result: LessonResult,
  date = new Date(),
  levelCount = LEVELS.length,
): UserProgress {
  const today = localDateKey(date);
  const currentBest = progress.bestByLevel[levelId];
  const nextStreak =
    progress.lastPracticeDate === today
      ? progress.currentStreak
      : progress.lastPracticeDate === previousLocalDateKey(date)
        ? progress.currentStreak + 1
        : 1;

  return {
    ...progress,
    unlockedLevel:
      result.passed && levelId >= progress.unlockedLevel
        ? Math.min(levelCount, levelId + 1)
        : progress.unlockedLevel,
    masteredLevels: result.passed && !progress.masteredLevels.includes(levelId)
      ? [...progress.masteredLevels, levelId].sort((a, b) => a - b)
      : progress.masteredLevels,
    recentLessons: [
      { levelId, wpm: result.wpm, accuracy: result.accuracy, errors: result.errors, passed: result.passed, date: today },
      ...progress.recentLessons,
    ].slice(0, RECENT_LESSON_LIMIT),
    bestByLevel: {
      ...progress.bestByLevel,
      [levelId]: {
        wpm: currentBest ? Math.max(currentBest.wpm, result.wpm) : result.wpm,
        accuracy: currentBest
          ? currentBest.wpm > result.wpm
            ? currentBest.accuracy
            : result.accuracy
          : result.accuracy,
        attempts: (currentBest?.attempts ?? 0) + 1,
      },
    },
    completedSessions: progress.completedSessions + 1,
    totalWpm: progress.totalWpm + result.wpm,
    currentStreak: nextStreak,
    longestStreak: Math.max(progress.longestStreak, nextStreak),
    lastPracticeDate: today,
  };
}

