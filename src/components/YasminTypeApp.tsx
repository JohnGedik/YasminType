"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { BrandMark } from "./BrandMark";
import { CloudSync } from "./CloudSync";
import { StatsHeader } from "./StatsHeader";
import { TypingArea } from "./TypingArea";
import { VirtualKeyboard } from "./VirtualKeyboard";
import { GameFeedbackBar } from "./GameFeedbackBar";
import { ProgressGarden } from "./ProgressGarden";
import { GardenBackdrop } from "./GardenBackdrop";
import { FlowerProgress } from "./FlowerProgress";
import { useDailyPractice } from "./useDailyPractice";
import { checkpointKey, DAILY_GOAL_SECONDS, FOCUS_MODE_KEY, readCheckpoint, type PracticeCheckpoint } from "@/lib/practiceSession";
import { recordGameStroke, type GameFeedback } from "@/lib/gameFeedback";
import { YasminCoachBanner } from "./YasminCoachBanner";
import { WelcomeDialog } from "./WelcomeDialog";
import { useKeySounds } from "./useKeySounds";
import { useLessonTimer } from "./useLessonTimer";
import { AZERBAIJANI_LEVELS, createDrill, formatKeys, getLevel, getLevels, LEVELS, SPANISH_LEVELS, TURKISH_LEVELS } from "@/lib/levelConfig";
import { createBackup, parseBackup } from "@/lib/backup";
import { LANGUAGE_NAMES, LOCALE_STORAGE_KEY, normalizeKey, resolveLocale, SUPPORTED_LOCALES } from "@/lib/locale";
import { MESSAGES } from "@/lib/messages";
import {
  activeStreak,
  DEFAULT_PROGRESS,
  parseStoredProgress,
  PROGRESS_STORAGE_KEY,
  TURKISH_PROGRESS_STORAGE_KEY,
  AZERBAIJANI_PROGRESS_STORAGE_KEY,
  SPANISH_PROGRESS_STORAGE_KEY,
  recordLesson,
  THEME_STORAGE_KEY,
} from "@/lib/progress";
import { calculateLessonResult } from "@/lib/scoring";
import type {
  CharacterResult,
  AppLocale,
  CoachMessage,
  KeystrokeEvent,
  LessonResult,
  UserProgress,
} from "@/lib/types";

const ROTATION_INTERVAL = 120;
const LevelModal = dynamic(() => import("./LevelModal").then((module) => module.LevelModal));
const INITIAL_DRILL = (
  "fj jf ffj jff jfj fjf jjf fff jjj fffj " +
  "jffj ffjj fjjf jjff fj fjf jjf jfj f j"
).repeat(3).slice(0, LEVELS[0].targetLength).trim();

function introMessage(levelId: number, locale: AppLocale): CoachMessage {
  const level = getLevel(levelId, locale);
  const t = MESSAGES[locale];
  return {
    tone: "intro",
    title: levelId === 1 ? t.introTitle : t.welcomeLevel(levelId),
    message: levelId === 1 ? t.introText : t.introKeys(formatKeys(level.newKeys, locale)),
  };
}

export function YasminTypeApp({ initialLocale, children }: { initialLocale?: AppLocale; children?: ReactNode }) {
  const router = useRouter();
  const [locale, setLocale] = useState<AppLocale>(initialLocale ?? "en");
  const [progressByLocale, setProgressByLocale] = useState<Record<AppLocale, UserProgress>>({
    en: DEFAULT_PROGRESS,
    tr: DEFAULT_PROGRESS,
    az: DEFAULT_PROGRESS,
    es: DEFAULT_PROGRESS,
  });
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [drill, setDrill] = useState(INITIAL_DRILL);
  const [results, setResults] = useState<CharacterResult[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [mistakeCounts, setMistakeCounts] = useState<Record<string, number>>({});
  const [focusKeys, setFocusKeys] = useState<string[]>([]);
  const [drillId, setDrillId] = useState(0);
  const [lastStroke, setLastStroke] = useState<KeystrokeEvent | null>(null);
  const [gameFeedback, setGameFeedback] = useState<GameFeedback>({ combo: 0, bestCombo: 0, timestamps: [] });
  const [coachMessage, setCoachMessage] = useState<CoachMessage>(introMessage(1, initialLocale ?? "en"));
  const [modal, setModal] = useState<"levels" | "result" | null>(null);
  const [result, setResult] = useState<LessonResult | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [backupMessage, setBackupMessage] = useState<"success" | "error" | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [today, setToday] = useState<Date | null>(null);
  const [resumeCheckpoint, setResumeCheckpoint] = useState<PracticeCheckpoint | null>(null);
  const [checkpointEnabled, setCheckpointEnabled] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [practiceStorageError, setPracticeStorageError] = useState(false);
  const checkpointRef = useRef<PracticeCheckpoint | null>(null);
  const completionLock = useRef(false);
  const backupInput = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const levelButtonRef = useRef<HTMLButtonElement>(null);
  const practiceRef = useRef<HTMLDivElement>(null);
  const { elapsedSeconds, running, paused, start, stop, reset, restore, getElapsedSeconds } = useLessonTimer();
  const { daily, error: dailyError, pause: pauseDaily, resume: resumeDaily } = useDailyPractice(hydrated, running && !paused && modal === null && !showWelcome);
  const {
    enabled: soundEnabled, error: soundError, toggle: toggleSound, play: playSound,
    ambientEnabled, toggleAmbient, keyVolume, ambientVolume, changeKeyVolume, changeAmbientVolume,
  } = useKeySounds(running && !paused && modal === null && !showWelcome);

  const t = MESSAGES[locale];
  const levels = getLevels(locale);
  const level = getLevel(selectedLevel, locale);
  const progress = progressByLocale[locale];
  const liveResult = calculateLessonResult(results, correctAttempts, attempts, elapsedSeconds, level.targetWpm);
  const { accuracy, wpm, errors } = liveResult;
  const averageWpm = progress.completedSessions
    ? Math.round(progress.totalWpm / progress.completedSessions)
    : 0;
  const bestThisLevel = progress.bestByLevel[selectedLevel]?.wpm ?? 0;

  useEffect(() => {
    const header = headerRef.current;
    const practice = practiceRef.current;
    if (!header || !practice) return;
    const observer = new ResizeObserver(() => {
      practice.style.setProperty("--practice-header-height", `${header.getBoundingClientRect().height}px`);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const practice = practiceRef.current;
    const header = headerRef.current;
    if (!practice || !header) return;
    const top = practice.getBoundingClientRect().top + window.scrollY - header.getBoundingClientRect().height - 8;
    window.scrollTo({ top, behavior: "instant" });
  }, [running]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const selectedLocale = initialLocale ?? resolveLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY), navigator.language);
      const query = new URLSearchParams(window.location.search);
      if (!initialLocale && !query.has("code") && !query.has("error") && !window.location.hash) {
        router.replace(`/${selectedLocale}${window.location.search}`);
        return;
      }
      const storedEnglish = parseStoredProgress(window.localStorage.getItem(PROGRESS_STORAGE_KEY), LEVELS.length);
      const storedTurkish = parseStoredProgress(window.localStorage.getItem(TURKISH_PROGRESS_STORAGE_KEY), TURKISH_LEVELS.length);
      const storedAzerbaijani = parseStoredProgress(window.localStorage.getItem(AZERBAIJANI_PROGRESS_STORAGE_KEY), AZERBAIJANI_LEVELS.length);
      const storedSpanish = parseStoredProgress(window.localStorage.getItem(SPANISH_PROGRESS_STORAGE_KEY), SPANISH_LEVELS.length);
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setProgressByLocale({ en: storedEnglish, tr: storedTurkish, az: storedAzerbaijani, es: storedSpanish });
      setLocale(selectedLocale);
      setToday(new Date());
      try {
        setResumeCheckpoint(readCheckpoint(window.localStorage.getItem(checkpointKey(selectedLocale)), selectedLocale, getLevels(selectedLocale).length));
      } catch (cause) {
        console.error("Could not restore practice settings", cause);
        setPracticeStorageError(true);
      }
      try { setFocusMode(window.localStorage.getItem(FOCUS_MODE_KEY) === "on"); }
      catch (cause) {
        console.error("Could not restore focus mode", cause);
        setPracticeStorageError(true);
      }
      setDrill(createDrill(getLevel(1, selectedLocale)));
      setCoachMessage(introMessage(1, selectedLocale));
      setTheme(savedTheme === "dark" || (!savedTheme && systemDark) ? "dark" : "light");
      setShowWelcome(window.localStorage.getItem("yasmintype.welcome.v1") !== "seen");
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialLocale, router]);

  const saveCheckpoint = useCallback((checkpoint: PracticeCheckpoint) => {
    try { window.localStorage.setItem(checkpointKey(locale), JSON.stringify(checkpoint)); }
    catch (cause) {
      console.error("Could not save the unfinished lesson", cause);
      setPracticeStorageError(true);
    }
  }, [locale]);

  const confirmPracticeAction = useCallback((message: string) => {
    pauseDaily();
    try { return window.confirm(message); }
    finally { resumeDaily(); }
  }, [pauseDaily, resumeDaily]);

  useEffect(() => {
    if (!hydrated || !checkpointEnabled) return;
    const checkpoint: PracticeCheckpoint = {
      version: 1, levelId: selectedLevel, text: drill,
      results: result ? [] : results,
      attempts: result ? 0 : attempts,
      correctAttempts: result ? 0 : correctAttempts,
      mistakeCounts: result ? {} : mistakeCounts,
      focusKeys, elapsedSeconds: result ? 0 : elapsedSeconds,
    };
    checkpointRef.current = checkpoint;
    const timer = window.setTimeout(() => saveCheckpoint(checkpoint), 0);
    return () => window.clearTimeout(timer);
  }, [attempts, checkpointEnabled, correctAttempts, drill, elapsedSeconds, focusKeys, hydrated, mistakeCounts, result, results, saveCheckpoint, selectedLevel]);

  useEffect(() => {
    const flush = () => {
      const checkpoint = checkpointRef.current;
      if (checkpoint) saveCheckpoint({ ...checkpoint, elapsedSeconds: checkpoint.attempts ? getElapsedSeconds(Date.now()) : 0 });
    };
    window.addEventListener("pagehide", flush);
    return () => {
      flush();
      window.removeEventListener("pagehide", flush);
    };
  }, [getElapsedSeconds, saveCheckpoint]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      try { window.localStorage.setItem(FOCUS_MODE_KEY, focusMode ? "on" : "off"); }
      catch (cause) {
        console.error("Could not save focus mode", cause);
        setPracticeStorageError(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [focusMode, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progressByLocale.en));
    window.localStorage.setItem(TURKISH_PROGRESS_STORAGE_KEY, JSON.stringify(progressByLocale.tr));
    window.localStorage.setItem(AZERBAIJANI_PROGRESS_STORAGE_KEY, JSON.stringify(progressByLocale.az));
    window.localStorage.setItem(SPANISH_PROGRESS_STORAGE_KEY, JSON.stringify(progressByLocale.es));
  }, [hydrated, progressByLocale]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (hydrated) window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [hydrated, theme]);

  useEffect(() => {
    const timer = window.setInterval(() => setToday(new Date()), 60_000);
    const refresh = () => setToday(new Date());
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  useEffect(() => {
    if (!lastStroke) return;
    const timer = window.setTimeout(() => setLastStroke(null), ROTATION_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [lastStroke]);

  const startDrill = useCallback((levelId: number, drillLocale: AppLocale = locale, focus: string[] = []) => {
    setResumeCheckpoint(null);
    setCheckpointEnabled(true);
    const nextLevel = getLevel(levelId, drillLocale);
    setSelectedLevel(levelId);
    setDrill(createDrill(nextLevel, Math.random, focus));
    setFocusKeys(focus);
    setDrillId((id) => id + 1);
    setResults([]);
    setAttempts(0);
    setCorrectAttempts(0);
    setMistakeCounts({});
    reset();
    setLastStroke(null);
    setGameFeedback({ combo: 0, bestCombo: 0, timestamps: [] });
    setResult(null);
    setModal(null);
    setCoachMessage(introMessage(levelId, drillLocale));
    completionLock.current = false;
  }, [locale, reset]);

  const resumeLesson = useCallback(() => {
    if (!resumeCheckpoint) return;
    setSelectedLevel(resumeCheckpoint.levelId);
    setDrill(resumeCheckpoint.text);
    setResults(resumeCheckpoint.results);
    setAttempts(resumeCheckpoint.attempts);
    setCorrectAttempts(resumeCheckpoint.correctAttempts);
    setMistakeCounts(resumeCheckpoint.mistakeCounts);
    setFocusKeys(resumeCheckpoint.focusKeys);
    restore(resumeCheckpoint.elapsedSeconds);
    setDrillId(id => id + 1);
    setGameFeedback({ combo: 0, bestCombo: 0, timestamps: [] });
    setCoachMessage(introMessage(resumeCheckpoint.levelId, locale));
    setResult(null);
    setModal(null);
    completionLock.current = false;
    setCheckpointEnabled(true);
    setResumeCheckpoint(null);
  }, [locale, restore, resumeCheckpoint]);

  const switchLocale = useCallback((nextLocale: AppLocale) => {
    if (nextLocale === locale) return;
    if (running && modal !== "result" && !confirmPracticeAction(t.confirmSwitch)) return;
    window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    router.push(`/${nextLocale}`);
  }, [confirmPracticeAction, locale, modal, router, running, t.confirmSwitch]);

  const finishLesson = useCallback(
    (nextResults: CharacterResult[], nextCorrect: number, nextAttempts: number) => {
      if (completionLock.current) return;
      completionLock.current = true;
      const duration = stop(Date.now());
      const finalResult = calculateLessonResult(
        nextResults,
        nextCorrect,
        nextAttempts,
        duration,
        level.targetWpm,
      );

      const date = new Date();
      if (focusKeys.length === 0) {
        setProgressByLocale((current) => ({
          ...current,
          [locale]: recordLesson(current[locale], selectedLevel, finalResult, date, levels.length),
        }));
      }
      setToday(date);
      setResult(finalResult);
      setCoachMessage(
        focusKeys.length > 0
          ? { tone: "intro", title: t.focusLabel, message: t.focusedFeedback }
          : finalResult.passed
          ? {
              tone: "celebration",
              title: t.celebrationTitle,
              message: t.celebration(finalResult.accuracy, finalResult.wpm),
            }
          : {
              tone: "retry",
              title: t.retryTitle,
              message: t.retryCoach(finalResult.accuracy),
            },
      );
      setModal("result");
    },
    [focusKeys.length, level.targetWpm, levels.length, locale, selectedLevel, stop, t],
  );

  const handleKey = useCallback(
    (key: string) => {
      if (!hydrated || paused || document.hidden || modal !== null || completionLock.current) return;
      if (key.length !== 1) return;
      const index = results.length;
      const expected = drill[index];
      if (!expected) return;

      const now = Date.now();
      setResumeCheckpoint(null);
      setCheckpointEnabled(true);
      if (!running) start(now);

      const correct = normalizeKey(key, locale) === normalizeKey(expected, locale);
      if (!correct) {
        setMistakeCounts((current) => ({ ...current, [expected]: (current[expected] ?? 0) + 1 }));
      }
      playSound(correct);
      const nextResults = [...results, { char: key, correct }];
      const nextCorrect = correctAttempts + (correct ? 1 : 0);
      const nextAttempts = attempts + 1;
      setResults(nextResults);
      setCorrectAttempts(nextCorrect);
      setAttempts(nextAttempts);
      setLastStroke({ key, expected, correct, timestamp: now });
      setGameFeedback((current) => recordGameStroke(current, correct, now));
      const nextAccuracy = Math.round((nextCorrect / nextAttempts) * 100);
      if (nextAttempts >= 8 && nextAccuracy < 90) {
        setCoachMessage({
          tone: "encouragement",
          title: t.encouragementTitle,
          message: t.encouragement,
        });
      }

      if (nextResults.length === drill.length) {
        finishLesson(nextResults, nextCorrect, nextAttempts);
      }
    },
    [attempts, correctAttempts, drill, finishLesson, hydrated, locale, modal, paused, playSound, results, running, start, t],
  );

  const handleBackspace = useCallback(() => {
    if (!results.length || modal || paused) return;
    setResults((current) => current.slice(0, -1));
    setGameFeedback((current) => ({ ...current, combo: 0, timestamps: [] }));
  }, [modal, paused, results.length]);

  const resetProgress = useCallback(() => {
    if (!confirmPracticeAction(t.confirmReset)) return;
    const fresh: UserProgress = { ...DEFAULT_PROGRESS, bestByLevel: {}, masteredLevels: [], recentLessons: [] };
    setProgressByLocale((current) => ({ ...current, [locale]: fresh }));
    startDrill(1);
  }, [confirmPracticeAction, locale, startDrill, t.confirmReset]);

  const skipLevel = useCallback(() => {
    if (running && !confirmPracticeAction(t.confirmSkip)) return;
    startDrill(Math.min(levels.length, selectedLevel + 1));
  }, [confirmPracticeAction, levels.length, running, selectedLevel, startDrill, t.confirmSkip]);

  const exportProgress = useCallback(() => {
    const url = URL.createObjectURL(new Blob([createBackup(progressByLocale)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "yasmintype-progress.json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [progressByLocale]);

  const importProgress = useCallback(async (file: File) => {
    setBackupMessage(null);
    try {
      if (file.size > 1_000_000) throw new Error("Backup exceeds size limit");
      const imported = parseBackup(await file.text());
      if (!confirmPracticeAction(t.confirmImport)) return;
      setProgressByLocale(imported);
      startDrill(1);
      setBackupMessage("success");
    } catch {
      setBackupMessage("error");
    }
  }, [confirmPracticeAction, startDrill, t.confirmImport]);

  const replaceProgress = useCallback((next: Record<AppLocale, UserProgress>) => {
    setProgressByLocale(next);
    startDrill(1);
  }, [startDrill]);

  const nextKey = drill[results.length];
  const overallProgress = useMemo(
    () => Math.round((progress.masteredLevels.length / levels.length) * 100),
    [levels.length, progress.masteredLevels.length],
  );
  const dailySeconds = Math.floor(daily.seconds);
  const dailyTime = `${Math.floor(dailySeconds / 60)}:${String(dailySeconds % 60).padStart(2, "0")}`;

  return (
    <main className="app-shell" data-focus-mode={focusMode || undefined}>
      <GardenBackdrop mastered={progress.masteredLevels.length} practicing={running && !paused} />
      <header ref={headerRef} className="app-header">
        <div className="header-inner">
          <BrandMark />
          <nav className="header-actions" aria-label={t.navigation}>
            <button ref={levelButtonRef} className="level-select-button" type="button" onClick={() => setModal("levels")}>
              <span>{t.level(selectedLevel)}</span>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
            </button>
            <div className="language-switch" role="group" aria-label={t.language}>
              {SUPPORTED_LOCALES.map((language) => (
                <a key={language} href={`/${language}`} hrefLang={language} lang={language}
                  aria-label={`${language.toUpperCase()} - ${LANGUAGE_NAMES[language]}`}
                  title={LANGUAGE_NAMES[language]}
                  aria-current={locale === language ? "page" : undefined}
                  onClick={(event) => {
                    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    if (hydrated) switchLocale(language);
                  }}>{language.toUpperCase()}</a>
              ))}
            </div>
            <button
              className="sound-button"
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? t.soundOff : t.soundOn}
              aria-pressed={soundEnabled}
              title={soundEnabled ? t.soundOff : t.soundOn}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 9v6h4l5 4V5L8 9H4Z" />
                {soundEnabled ? <path d="M16 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" /> : <path d="m16 10 4 4m0-4-4 4" />}
              </svg>
            </button>
            <button
              className="theme-toggle"
              type="button"
              onClick={() => setTheme((current) => (current === "light" ? "dark" : "light"))}
              aria-label={theme === "light" ? t.darkMode : t.lightMode}
            >
              <span className="theme-sun">☼</span>
              <span className="theme-moon">☾</span>
              <i />
            </button>
            <button className="reset-button" type="button" onClick={resetProgress}>{t.reset}</button>
            <button className="help-button" type="button" onClick={() => setShowWelcome(true)}>{t.help}</button>
          </nav>
        </div>
      </header>

      <div className="page-content">
        {soundError && <p className="sound-error" role="alert">{t.soundError}</p>}
        {(practiceStorageError || dailyError) && <p className="sound-error" role="alert">{t.practiceStorageError}</p>}
        <YasminCoachBanner message={coachMessage} messages={t} combo={gameFeedback.combo} />
        <StatsHeader
          levelId={selectedLevel}
          targetWpm={level.targetWpm}
          wpm={wpm}
          accuracy={accuracy}
          errors={errors}
          streak={today ? activeStreak(progress, today) : 0}
          started={running || results.length > 0}
          messages={t}
        />

        <div ref={practiceRef} className="practice-workspace" data-practicing={running || undefined}>
        <div className="practice-heading">
        <section className="practice-tools" aria-label={t.practiceTools}>
          <div className="daily-goal">
            <div role="progressbar" aria-label={t.dailyGoal} aria-describedby="daily-goal-note" aria-valuemin={0} aria-valuemax={DAILY_GOAL_SECONDS} aria-valuenow={dailySeconds} aria-valuetext={t.dailyProgress(dailyTime)}>
              <FlowerProgress percent={Math.floor(daily.seconds / DAILY_GOAL_SECONDS * 100)} />
            </div>
            <span id="daily-goal-note" className="sr-only">{t.dailyNote}</span>
            <div><strong>{t.dailyGoal}</strong><p>{dailyTime} / 5:00</p>
              {daily.seconds >= DAILY_GOAL_SECONDS ? <span role="status">{t.dailyComplete}</span> : <small>{t.dailyNote}</small>}
            </div>
          </div>
          <div className="practice-tools-actions">
            {resumeCheckpoint && <button className="secondary-button" type="button" disabled={!hydrated} onClick={resumeLesson} title={t.resumeNote}>{t.resumeLesson(resumeCheckpoint.levelId)}</button>}
            <button className="secondary-button" type="button" disabled={!hydrated} aria-pressed={focusMode} onClick={() => setFocusMode(current => !current)} title={t.focusModeNote}>{t.focusMode}</button>
          </div>
        </section>
        <div className="lesson-heading">
          <div>
            <span className="eyebrow">{t.level(selectedLevel)} · {focusKeys.length ? t.focusLabel : formatKeys(level.newKeys, locale)}</span>
            <h1>{level.name}</h1>
          </div>
          <div className="lesson-actions">
          <button className="text-button" type="button" onClick={() => startDrill(selectedLevel, locale, focusKeys)}>
            {t.newDrill}
            <span aria-hidden="true">↻</span>
          </button>
          <button className="skip-level-button" type="button" disabled={!hydrated || selectedLevel === levels.length} onClick={skipLevel} title={t.skipNote}>{t.skipLevel}<span aria-hidden="true">→</span></button>
          </div>
        </div>
        <GameFeedbackBar feedback={gameFeedback} active={running && !paused && modal === null} messages={t} />
        </div>

        <TypingArea
          key={drillId}
          text={drill}
          results={results}
          active={running}
          paused={paused}
          ready={hydrated && modal === null && !showWelcome}
          messages={t}
          onKey={handleKey}
          onBackspace={handleBackspace}
        />

        <VirtualKeyboard
          unlockedKeys={level.unlockedKeys}
          nextKey={nextKey}
          lastStroke={lastStroke}
          strokeId={attempts}
          combo={gameFeedback.combo}
          locale={locale}
          messages={t}
        />
        </div>

        <section className="progress-strip" aria-label={t.overallProgress}>
          <div className="progress-copy">
            <span className="progress-icon">✦</span>
            <div>
              <strong>{t.garden}</strong>
              <p>{t.masteredCount(progress.masteredLevels.length, levels.length)}</p>
            </div>
          </div>
          <div className="overall-progress">
            <span><b>{overallProgress}%</b> {t.complete}</span>
            <div><i style={{ width: `${overallProgress}%` }} /></div>
          </div>
          <div className="personal-bests">
            <span>{t.average} <b>{averageWpm} {t.wpm}</b></span>
            <span>{t.levelBest} <b>{bestThisLevel} {t.wpm}</b></span>
          </div>
          <button className="mobile-reset" type="button" onClick={resetProgress}>{t.resetProgress}</button>
        </section>
        <ProgressGarden masteredLevels={progress.masteredLevels} unlockedLevel={progress.unlockedLevel} total={levels.length} messages={t} />
        <section className="recent-lessons" aria-labelledby="recent-lessons-heading">
          <div className="recent-heading">
            <div>
              <span className="eyebrow">{t.journey}</span>
              <h2 id="recent-lessons-heading">{t.recentPractice}</h2>
            </div>
            <span>{t.lastLessons(progress.recentLessons.length)}</span>
          </div>
          {progress.recentLessons.length === 0 ? (
            <p className="recent-empty">{t.recentEmpty}</p>
          ) : (
            <ol className="recent-list">
              {progress.recentLessons.map((lesson, index) => (
                <li className="recent-item" key={`${lesson.date}-${lesson.levelId}-${index}`}>
                  <span className="recent-level">{t.level(lesson.levelId)}<small>{lesson.date}</small></span>
                  <span><strong>{lesson.wpm}</strong> {t.wpm}</span>
                  <span><strong>{lesson.accuracy}%</strong> {t.accuracy}</span>
                  <span className={lesson.passed ? "recent-passed" : "recent-practice"}>{lesson.passed ? t.mastered : t.practiced}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
        <section className="soundscape-panel" aria-labelledby="soundscape-heading">
          <div><h2 id="soundscape-heading">{t.soundscape}</h2><p>{t.soundscapeNote}</p></div>
          <div className="soundscape-controls">
            <button type="button" className="secondary-button" aria-pressed={soundEnabled} disabled={!hydrated} onClick={toggleSound}>{soundEnabled ? t.soundOff : t.soundOn}</button>
            <label><input type="checkbox" checked={ambientEnabled} disabled={!hydrated} onChange={toggleAmbient} />{t.ambientSound}</label>
            <label>{t.keyVolume}<input type="range" min="0" max="100" value={Math.round(keyVolume * 100)} disabled={!hydrated} onChange={(event) => changeKeyVolume(Number(event.currentTarget.value) / 100)} /><output>{Math.round(keyVolume * 100)}%</output></label>
            <label>{t.ambientVolume}<input type="range" min="0" max="100" value={Math.round(ambientVolume * 100)} disabled={!hydrated} onChange={(event) => changeAmbientVolume(Number(event.currentTarget.value) / 100)} /><output>{Math.round(ambientVolume * 100)}%</output></label>
          </div>
        </section>
        <section className="backup-section" aria-labelledby="backup-heading">
          <div>
            <h2 id="backup-heading">{t.backupTitle}</h2>
            <p>{t.backupDescription}</p>
            {backupMessage && <p role={backupMessage === "error" ? "alert" : "status"}>{backupMessage === "error" ? t.importError : t.importSuccess}</p>}
          </div>
          <div className="backup-actions">
            <button className="secondary-button" type="button" disabled={!hydrated} onClick={exportProgress}>{t.exportBackup}</button>
            <button className="secondary-button" type="button" disabled={!hydrated} onClick={() => backupInput.current?.click()}>{t.importBackup}</button>
            <input ref={backupInput} type="file" accept="application/json,.json" hidden onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void importProgress(file);
            }} />
          </div>
        </section>
        <CloudSync progress={progressByLocale} ready={hydrated} onReplace={replaceProgress} messages={t} />
        {children}
      </div>

      <footer className="app-footer">
        <span><BrandMark /></span>
        <p>{t.footer}</p>
        <span>{t.footerNote}</span>
      </footer>

      {modal && (
        <LevelModal
          mode={modal}
          selectedLevel={selectedLevel}
          unlockedLevel={progress.unlockedLevel}
          masteredLevels={progress.masteredLevels}
          practicedLevels={Object.keys(progress.bestByLevel).map(Number)}
          locale={locale}
          messages={t}
          mistakeCounts={mistakeCounts}
          focusedPractice={focusKeys.length > 0}
          onFocusPractice={(keys) => startDrill(selectedLevel, locale, keys)}
          result={result ?? undefined}
          onSelect={startDrill}
          onClose={() => {
            setModal(null);
            window.requestAnimationFrame(() => levelButtonRef.current?.focus());
          }}
          onRetry={() => startDrill(selectedLevel, locale, focusKeys)}
          onAdvance={() => startDrill(Math.min(levels.length, selectedLevel + 1))}
          onSkip={skipLevel}
          isLastLevel={selectedLevel === levels.length}
        />
      )}
      {showWelcome && (
        <WelcomeDialog messages={t} onClose={() => {
          window.localStorage.setItem("yasmintype.welcome.v1", "seen");
          setShowWelcome(false);
        }} />
      )}
    </main>
  );
}

