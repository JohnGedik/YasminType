"use client";

import { getLevels, formatKeys } from "@/lib/levelConfig";
import type { AppLocale, LessonResult } from "@/lib/types";
import type { Messages } from "@/lib/messages";
import { useEffect, useRef } from "react";
import { JasmineFlower } from "./BrandMark";

const MAP_OFFSETS = [0, 12, 24, 12] as const;

function lessonMapPath(count: number): string {
  return Array.from({ length: count }, (_, index) => {
    const x = MAP_OFFSETS[index % MAP_OFFSETS.length];
    const y = index * 108 + 54;
    if (index === 0) return `M ${x} ${y}`;
    const previousX = MAP_OFFSETS[(index - 1) % MAP_OFFSETS.length];
    return `C ${previousX} ${y - 54}, ${x} ${y - 54}, ${x} ${y}`;
  }).join(" ");
}

interface LevelModalProps {
  mode: "levels" | "result";
  selectedLevel: number;
  unlockedLevel: number;
  masteredLevels: readonly number[];
  practicedLevels: readonly number[];
  result?: LessonResult;
  onSelect: (levelId: number) => void;
  onClose: () => void;
  onRetry: () => void;
  onAdvance: () => void;
  onSkip: () => void;
  isLastLevel: boolean;
  locale: AppLocale;
  messages: Messages;
  mistakeCounts: Record<string, number>;
  focusedPractice: boolean;
  onFocusPractice: (keys: string[]) => void;
}

export function LevelModal({
  mode,
  selectedLevel,
  unlockedLevel,
  masteredLevels,
  practicedLevels,
  result,
  onSelect,
  onClose,
  onRetry,
  onAdvance,
  onSkip,
  isLastLevel,
  locale,
  messages: t,
  mistakeCounts,
  focusedPractice,
  onFocusPractice,
}: LevelModalProps) {
  const levels = getLevels(locale);
  const celebrationStars = result?.passed ? result.errors === 0 ? 3 : 2 : 1;
  const weakKeys = Object.entries(mistakeCounts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], locale))
    .slice(0, 3);
  const dialogRef = useRef<HTMLDivElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const advanceRef = useRef<HTMLButtonElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && mode === "levels") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, onClose]);

  useEffect(() => {
    if (mode === "result" && result?.passed && !focusedPractice && !isLastLevel) {
      advanceRef.current?.focus({ preventScroll: true });
    } else if (mode === "result" && result && !result.passed) {
      retryRef.current?.focus();
    } else {
      dialogRef.current?.focus();
      if (mode === "levels") selectedRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [focusedPractice, isLastLevel, mode, result, selectedLevel]);

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={mode === "levels" ? onClose : undefined}>
      <div
        className={mode === "levels" ? "modal-card level-picker" : "modal-card result-card"}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        ref={dialogRef}
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
          if (!buttons.length) return;
          const first = buttons[0];
          const last = buttons[buttons.length - 1];
          if (event.shiftKey && (document.activeElement === first || document.activeElement === event.currentTarget)) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }}
      >
        {mode === "levels" ? (
          <>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">{t.learningPath}</span>
                <h2 id="modal-title">{t.chooseLevel}</h2>
              </div>
              <button className="icon-button" type="button" onClick={onClose} aria-label={t.closeLevels}>×</button>
            </div>
            <p className="skip-level-note">{t.skipNote}</p>
            <div className="lesson-map-wrap">
              <svg className="lesson-map-trail" viewBox={`0 0 100 ${levels.length * 108}`} preserveAspectRatio="none" aria-hidden="true">
                <path d={lessonMapPath(levels.length)} />
                <path className="map-trail-unlocked" d={lessonMapPath(unlockedLevel)} />
              </svg>
              <ol className="lesson-map" aria-label={t.learningPath}>
              {levels.map((level, index) => {
                const ahead = level.id > unlockedLevel;
                const complete = masteredLevels.includes(level.id);
                const practiced = practicedLevels.includes(level.id);
                return (
                  <li key={level.id} style={{ marginLeft: `${MAP_OFFSETS[index % MAP_OFFSETS.length]}%` }}>
                  <button
                    className="level-option map-stop"
                    type="button"
                    data-selected={level.id === selectedLevel}
                    data-mastered={complete || undefined}
                    data-next={level.id === unlockedLevel && !complete || undefined}
                    aria-current={level.id === selectedLevel ? "step" : undefined}
                    data-ahead={ahead || undefined}
                    ref={level.id === selectedLevel ? selectedRef : undefined}
                    onClick={() => onSelect(level.id)}
                  >
                    <span className="level-option-index map-node" aria-hidden="true">
                      {complete ? <JasmineFlower className="map-flower" /> : level.id}
                    </span>
                    <span>
                      <span className="map-level-label">{t.level(level.id)}</span>
                      <strong>{level.name}</strong>
                      <small>{t.addKeys(formatKeys(level.newKeys, locale), level.targetWpm)}</small>
                    </span>
                    <span className="level-option-state" data-state={complete ? "mastered" : practiced ? "practiced" : "available"}>{complete ? t.mastered : practiced ? t.practiced : ahead ? t.practiceAhead : t.available}</span>
                  </button>
                  </li>
                );
              })}
              </ol>
            </div>
          </>
        ) : result ? (
          <>
            {!focusedPractice && (
              <div className="milestone-reward">
                {result.passed && <div className="milestone-confetti" aria-hidden="true">
                  {Array.from({ length: 24 }, (_, index) => <i key={index} style={{ left: `${(index * 17) % 100}%`, animationDelay: `${(index % 6) * 0.07}s` }} />)}
                </div>}
                <div className="milestone-stars" role="img" aria-label={t.collectedStars(celebrationStars)} title={t.visualRewards}>
                  {[1, 2, 3].map((star) => <span key={star} data-earned={star <= celebrationStars || undefined} aria-hidden="true">★</span>)}
                </div>
                <span className="milestone-level">{t.level(selectedLevel)}</span>
                {result.passed && (
                  <div className="garden-delivery">
                    <div className="reward-flight" aria-hidden="true">
                      {Array.from({ length: celebrationStars }, (_, star) => <i key={star} style={{ animationDelay: `${0.6 + star * 0.15}s` }}>★</i>)}
                    </div>
                    <div className="reward-planter" aria-hidden="true"><JasmineFlower className="reward-flower" /><i /></div>
                    <p>{t.gardenReward}</p>
                    {!isLastLevel && <span className="next-level-reveal">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M8 11V7a4 4 0 0 1 8 0M6 11h12v10H6z" /></svg>
                      {t.level(selectedLevel + 1)} · {t.available}
                    </span>}
                  </div>
                )}
              </div>
            )}
            <div className={`result-emblem ${result.passed ? "passed" : ""}`}>
              {result.passed ? "✦" : "↻"}
            </div>
            <span className="eyebrow">{focusedPractice ? t.focusLabel : result.passed ? t.lessonComplete : t.keepGrowing}</span>
            <h2 id="modal-title">{result.passed ? t.beautifulWork : t.almostThere}</h2>
            <p className="result-feedback">
              {focusedPractice
                ? t.focusedFeedback
                : result.passed
                ? isLastLevel
                  ? t.finalFeedback
                  : t.passedFeedback
                : result.accuracy < 95
                  ? t.accuracyFeedback
                  : t.speedFeedback(levels[selectedLevel - 1].targetWpm)}
            </p>
            <div className="result-stats">
              <div><strong>{result.wpm}</strong><span>{t.wpm}</span></div>
              <div><strong>{result.accuracy}%</strong><span>{t.accuracy}</span></div>
              <div><strong>{result.errors}</strong><span>{t.errors}</span></div>
            </div>
            <div className="mastery-row">
              <span className={result.wpm >= levels[selectedLevel - 1].targetWpm ? "mastery-met" : ""}>
                {result.wpm >= levels[selectedLevel - 1].targetWpm ? "✓" : "○"} {t.speedTarget(levels[selectedLevel - 1].targetWpm)}
              </span>
              <span className={result.accuracy >= 95 ? "mastery-met" : ""}>
                {result.accuracy >= 95 ? "✓" : "○"} {t.accuracyTarget}
              </span>
            </div>
            <div className="weak-keys">
              <strong>{t.focusTitle}</strong>
              <p>{weakKeys.length
                ? weakKeys.map(([key, count]) => `${key === " " ? t.space : key.toLocaleUpperCase(locale)} (${count})`).join(" · ")
                : t.noMistakes}</p>
            </div>
            {focusedPractice && <p className="focused-note">{t.focusNote}</p>}
            <div className="result-actions">
              <button ref={retryRef} className={result.passed ? "secondary-button" : "primary-button"} type="button" onClick={onRetry}>{t.practiceAgain}</button>
              {!result.passed && !isLastLevel && !focusedPractice && (
                <button className="secondary-button" type="button" onClick={onSkip} title={t.skipNote}>{t.skipLevel}</button>
              )}
              {weakKeys.length > 0 && (
                <button className="secondary-button" type="button" onClick={() => onFocusPractice(weakKeys.map(([key]) => key))}>{t.focusPractice}</button>
              )}
              {result.passed && !focusedPractice && !isLastLevel && (
                <button ref={advanceRef} className="primary-button" type="button" onClick={onAdvance}>{t.continueTo(selectedLevel + 1)}</button>
              )}
              {isLastLevel && result.passed && !focusedPractice && (
                <button className="primary-button" type="button" onClick={onRetry}>{t.newBest}</button>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

