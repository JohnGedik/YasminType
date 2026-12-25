import { DEFAULT_PROGRESS } from "./progress.ts";
import type { ProgressByLocale } from "./backup";

export function emptyProgress(): ProgressByLocale {
  return {
    en: { ...DEFAULT_PROGRESS, bestByLevel: {}, masteredLevels: [], recentLessons: [] },
    tr: { ...DEFAULT_PROGRESS, bestByLevel: {}, masteredLevels: [], recentLessons: [] },
    az: { ...DEFAULT_PROGRESS, bestByLevel: {}, masteredLevels: [], recentLessons: [] },
    es: { ...DEFAULT_PROGRESS, bestByLevel: {}, masteredLevels: [], recentLessons: [] },
    id: { ...DEFAULT_PROGRESS, bestByLevel: {}, masteredLevels: [], recentLessons: [] },
    ms: { ...DEFAULT_PROGRESS, bestByLevel: {}, masteredLevels: [], recentLessons: [] },
    fil: { ...DEFAULT_PROGRESS, bestByLevel: {}, masteredLevels: [], recentLessons: [] },
  };
}

function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, item: unknown) => {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      return Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)));
    }
    return item;
  });
}

export function sameProgress(left: ProgressByLocale, right: ProgressByLocale): boolean {
  return canonical(left) === canonical(right);
}

export function needsProgressChoice(local: ProgressByLocale, remote: ProgressByLocale | null): boolean {
  if (remote && sameProgress(local, remote)) return false;
  return !sameProgress(local, emptyProgress());
}
