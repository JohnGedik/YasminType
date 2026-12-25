"use client";

import { useEffect, useRef } from "react";
import type { CharacterResult } from "@/lib/types";
import type { Messages } from "@/lib/messages";
import { FlowerProgress } from "./FlowerProgress";

interface TypingAreaProps {
  text: string;
  results: CharacterResult[];
  active: boolean;
  paused: boolean;
  ready: boolean;
  messages: Messages;
  onKey: (key: string) => void;
  onBackspace: () => void;
}

export function TypingArea({
  text,
  results,
  active,
  paused,
  ready,
  messages: t,
  onKey,
  onBackspace,
}: TypingAreaProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const composingRef = useRef(false);

  useEffect(() => {
    if (ready && !paused) inputRef.current?.focus({ preventScroll: true });
  }, [text, ready, paused]);

  useEffect(() => {
    const container = textRef.current;
    const cursor = container?.querySelector<HTMLElement>(".target-char.current");
    if (!container || !cursor) return;
    const bounds = container.getBoundingClientRect();
    const position = cursor.getBoundingClientRect();
    if (position.top < bounds.top + 8 || position.bottom > bounds.bottom - 8) {
      container.scrollTop += position.top - bounds.top - (bounds.height - position.height) / 2;
    }
  }, [results.length, text]);

  return (
    <section
      className="typing-card"
      aria-label={t.typingPractice}
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
      <div className="typing-card-topline">
        <span role="status">{paused ? t.paused : active ? t.inProgress : t.ready}</span>
        <div className="lesson-progress-display">
          <FlowerProgress percent={Math.round((results.length / text.length) * 100)} />
          <span>{t.percentComplete(Math.round((results.length / text.length) * 100))}</span>
        </div>
      </div>

      <div className="typing-progress" aria-hidden="true">
        <span style={{ width: `${(results.length / text.length) * 100}%` }} />
      </div>

      <div ref={textRef} className="target-text" aria-hidden="true">
        {Array.from(text).map((char, index) => {
          const result = results[index];
          const state = result
            ? result.correct
              ? "correct"
              : "incorrect"
            : index === results.length
              ? "current"
              : "upcoming";

          return (
            <span className={`target-char ${state}`} key={`${index}-${char}`} aria-hidden="true">
              {char === " " ? "\u00A0" : char}
            </span>
          );
        })}
      </div>
      <span className="sr-only" id="typing-target">{text}</span>
      <span className="sr-only" id="typing-position" aria-live="polite" aria-atomic="true">
        {results.at(-1)?.correct === false ? `${t.inputIncorrect} ` : ""}
        {text[results.length] ? t.inputNext(text[results.length] === " " ? t.space : text[results.length]) : ""}
      </span>

      <input
        ref={inputRef}
        className="typing-capture"
        aria-label={t.inputLabel}
        aria-describedby="typing-target typing-position"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        inputMode="text"
        disabled={!ready || paused}
        onCompositionStart={() => { composingRef.current = true; }}
        onCompositionEnd={(event) => {
          composingRef.current = false;
          const value = event.currentTarget.value;
          event.currentTarget.value = "";
          if (value) onKey(value.normalize("NFC").slice(-1));
        }}
        onChange={(event) => {
          if (composingRef.current) return;
          const value = event.currentTarget.value;
          event.currentTarget.value = "";
          if (value) onKey(value.slice(-1));
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.metaKey || (event.ctrlKey && !event.altKey) || (event.altKey && !event.ctrlKey)) return;
          if (event.key === "Backspace") {
            event.preventDefault();
            onBackspace();
            return;
          }
          if (event.key.length === 1) {
            event.preventDefault();
            onKey(event.key);
          }
        }}
      />

      <div className="typing-hint">
        <span className="keycap-small">{t.space}</span>
        {t.spaceHint}
        <span className="hint-dot" />
        {t.eyesHint}
      </div>
    </section>
  );
}

