"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useLessonTimer() {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const startedAt = useRef<number | null>(null);
  const pausedAt = useRef<number | null>(null);
  const pausedMilliseconds = useRef(0);
  const runningRef = useRef(false);
  const restoredSeconds = useRef(0);

  const getElapsedSeconds = useCallback((now: number) => {
    if (startedAt.current === null) return restoredSeconds.current;
    return restoredSeconds.current + Math.max(0, ((pausedAt.current ?? now) - startedAt.current - pausedMilliseconds.current) / 1000);
  }, []);

  const start = useCallback((now: number) => {
    if (runningRef.current) return;
    startedAt.current = now;
    runningRef.current = true;
    setRunning(true);
  }, []);

  const stop = useCallback((now: number) => {
    const elapsed = getElapsedSeconds(now);
    runningRef.current = false;
    setElapsedSeconds(elapsed);
    setRunning(false);
    return elapsed;
  }, [getElapsedSeconds]);

  const reset = useCallback(() => {
    startedAt.current = null;
    pausedAt.current = null;
    pausedMilliseconds.current = 0;
    runningRef.current = false;
    restoredSeconds.current = 0;
    setElapsedSeconds(0);
    setRunning(false);
    setPaused(false);
  }, []);

  const restore = useCallback((seconds: number) => {
    reset();
    restoredSeconds.current = seconds;
    setElapsedSeconds(seconds);
  }, [reset]);

  useEffect(() => {
    const handleVisibility = () => {
      if (!runningRef.current) return;
      const now = Date.now();
      if (document.hidden && pausedAt.current === null) {
        pausedAt.current = now;
        setElapsedSeconds(getElapsedSeconds(now));
        setPaused(true);
      } else if (!document.hidden && pausedAt.current !== null) {
        pausedMilliseconds.current += now - pausedAt.current;
        pausedAt.current = null;
        setElapsedSeconds(getElapsedSeconds(now));
        setPaused(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [getElapsedSeconds]);

  useEffect(() => {
    if (!running || paused) return;
    const timer = window.setInterval(() => setElapsedSeconds(getElapsedSeconds(Date.now())), 250);
    return () => window.clearInterval(timer);
  }, [getElapsedSeconds, paused, running]);

  return { elapsedSeconds, running, paused, start, stop, reset, restore, getElapsedSeconds };
}
