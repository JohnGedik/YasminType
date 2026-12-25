export type CoachTone = "intro" | "encouragement" | "celebration" | "retry";
export type AppLocale = "en" | "tr" | "az" | "es" | "id" | "ms" | "fil";

export interface LevelDefinition {
  id: number;
  locale: AppLocale;
  name: string;
  description: string;
  newKeys: readonly string[];
  unlockedKeys: readonly string[];
  targetWpm: number;
  targetLength: number;
}

export interface KeystrokeEvent {
  key: string;
  expected: string;
  correct: boolean;
  timestamp: number;
}

export interface CharacterResult {
  char: string;
  correct: boolean;
}

export interface CoachMessage {
  tone: CoachTone;
  title: string;
  message: string;
}

export interface LessonResult {
  wpm: number;
  accuracy: number;
  errors: number;
  elapsedSeconds: number;
  passed: boolean;
}

export interface LevelBest {
  wpm: number;
  accuracy: number;
  attempts: number;
}

export interface RecentLesson {
  levelId: number;
  wpm: number;
  accuracy: number;
  errors: number;
  passed: boolean;
  date: string;
}

export interface UserProgress {
  version: 1;
  unlockedLevel: number;
  bestByLevel: Record<number, LevelBest>;
  masteredLevels: number[];
  recentLessons: RecentLesson[];
  completedSessions: number;
  totalWpm: number;
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate: string | null;
}

