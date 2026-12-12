"use client";

import { getLevels, formatKeys } from "@/lib/levelConfig";
import type { AppLocale, LessonResult } from "@/lib/types";
import type { Messages } from "@/lib/messages";
import { useEffect, useRef } from "react";

interface LevelModalProps {
  mode: "levels" | "result";
  selectedLevel: number;
  unlockedLevel: number;
  masteredLevels: readonly number[];
  result?: LessonResult;
  onSelect: (levelId: number) => void;
  onClose: () => void;
  onRetry: () => void;
  onAdvance: () => void;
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
  result,
  onSelect,
  onClose,
  onRetry,
  onAdvance,
  isLastLevel,
  locale,
  messages: t,
  mistakeCounts,
  focusedPractice,
  onFocusPractice,
}: LevelModalProps) {
  const levels = getLevels(locale);
  const weakKeys = Object.entries(mistakeCounts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], locale))
    .slice(0, 3);
  const dialogRef = useRef<HTMLDivElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && mode === "levels") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, onClose]);

  useEffect(() => {
    if (mode === "result" && result && !result.passed) {
      retryRef.current?.focus();
    } else {
      dialogRef.current?.focus();
    }
  }, [mode, result]);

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
            <div className="level-list">
              {levels.map((level) => {
                const locked = level.id > unlockedLevel;
                const complete = masteredLevels.includes(level.id);
                return (
                  <button
                    className="level-option"
                    type="button"
                    data-selected={level.id === selectedLevel}
                    disabled={locked}
                    key={level.id}
                    onClick={() => onSelect(level.id)}
                  >
                    <span className="level-option-index">{complete ? "✓" : level.id}</span>
                    <span>
                      <strong>{level.name}</strong>
                      <small>{locked ? t.unlockLevel(level.id - 1) : t.addKeys(formatKeys(level.newKeys, locale), level.targetWpm)}</small>
                    </span>
                    <span className="level-option-state">{locked ? t.locked : complete ? t.mastered : t.available}</span>
                  </button>
                );
              })}
            </div>
          </>
        ) : result ? (
          <>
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
              {weakKeys.length > 0 && (
                <button className="secondary-button" type="button" onClick={() => onFocusPractice(weakKeys.map(([key]) => key))}>{t.focusPractice}</button>
              )}
              {result.passed && !focusedPractice && !isLastLevel && (
                <button className="primary-button" type="button" onClick={onAdvance}>{t.continueTo(selectedLevel + 1)}</button>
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

