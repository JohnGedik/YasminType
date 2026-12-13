"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { addPracticeTime, DAILY_PRACTICE_KEY, readDailyPractice, type DailyPractice } from "@/lib/practiceSession";

export function useDailyPractice(ready: boolean, active: boolean) {
  const [daily, setDaily] = useState<DailyPractice>({ date: "", seconds: 0 });
  const [error, setError] = useState(false);
  const clock = useRef<{ pause: () => void; resume: () => void } | null>(null);
  const pause = useCallback(() => clock.current?.pause(), []);
  const resume = useCallback(() => clock.current?.resume(), []);

  useEffect(() => {
    if (!ready) return;
    let current: DailyPractice;
    let previous: number | null = null;
    let interval: number | undefined;
    const reportError = (cause: unknown) => {
      console.error("Could not save daily practice time", cause);
      setError(true);
    };
    const tick = () => {
      if (!current) return;
      const now = Date.now();
      const next = addPracticeTime(current, previous ?? now, now);
      previous = active && !document.hidden ? now : null;
      if (next.date === current.date && next.seconds === current.seconds) return;
      current = next;
      setDaily(next);
      try { window.localStorage.setItem(DAILY_PRACTICE_KEY, JSON.stringify(next)); }
      catch (cause) { reportError(cause); }
    };
    const timer = window.setTimeout(() => {
      try { current = readDailyPractice(window.localStorage.getItem(DAILY_PRACTICE_KEY)); }
      catch (cause) {
        reportError(cause);
        current = readDailyPractice(null);
      }
      setDaily(current);
      previous = active && !document.hidden ? Date.now() : null;
      clock.current = {
        pause: () => { tick(); previous = null; },
        resume: () => { previous = active && !document.hidden ? Date.now() : null; },
      };
      interval = window.setInterval(tick, 1000);
    }, 0);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pagehide", tick);
    return () => {
      tick();
      clock.current = null;
      window.clearTimeout(timer);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pagehide", tick);
    };
  }, [active, ready]);

  return { daily, error, pause, resume };
}
