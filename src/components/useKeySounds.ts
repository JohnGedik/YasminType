"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SOUND_STORAGE_KEY } from "@/lib/progress";
import { createTypewriterSamples } from "@/lib/typewriterSound";

interface SoundKit {
  context: AudioContext;
  correct: AudioBuffer;
  incorrect: AudioBuffer;
}

function makeClick(context: AudioContext, correct: boolean): AudioBuffer {
  const samples = createTypewriterSamples(context.sampleRate, correct);
  const buffer = context.createBuffer(1, samples.length, context.sampleRate);
  buffer.getChannelData(0).set(samples);
  return buffer;
}

export function useKeySounds() {
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const kitRef = useRef<SoundKit | null>(null);
  const enabledRef = useRef(false);

  const disableWithError = useCallback((cause: unknown) => {
    console.error("YasminType could not play key sounds:", cause);
    enabledRef.current = false;
    setEnabled(false);
    window.localStorage.setItem(SOUND_STORAGE_KEY, "off");
    setError("Key sounds are unavailable. Check your browser audio settings and try again.");
  }, []);

  const getKit = useCallback((): SoundKit | null => {
    try {
      if (!kitRef.current) {
        if (!window.AudioContext) throw new Error("Web Audio is not supported.");
        const context = new AudioContext();
        kitRef.current = {
          context,
          correct: makeClick(context, true),
          incorrect: makeClick(context, false),
        };
      }
      return kitRef.current;
    } catch (cause) {
      disableWithError(cause);
      return null;
    }
  }, [disableWithError]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (window.localStorage.getItem(SOUND_STORAGE_KEY) === "on" && getKit()) {
        enabledRef.current = true;
        setEnabled(true);
      }
    }, 0);
    return () => {
      window.clearTimeout(timer);
      if (kitRef.current) {
        void kitRef.current.context.close().catch(console.error);
        kitRef.current = null;
      }
    };
  }, [getKit]);

  const toggle = useCallback(() => {
    if (enabledRef.current) {
      enabledRef.current = false;
      setEnabled(false);
      window.localStorage.setItem(SOUND_STORAGE_KEY, "off");
      setError(null);
      return;
    }
    const kit = getKit();
    if (!kit) return;
    enabledRef.current = true;
    setEnabled(true);
    setError(null);
    window.localStorage.setItem(SOUND_STORAGE_KEY, "on");
    if (kit.context.state === "suspended") {
      void kit.context.resume().catch(disableWithError);
    }
  }, [disableWithError, getKit]);

  const play = useCallback((correct: boolean) => {
    if (!enabledRef.current) return;
    const kit = getKit();
    if (!kit) return;
    try {
      if (kit.context.state === "suspended") {
        void kit.context.resume().catch(disableWithError);
      }
      const source = kit.context.createBufferSource();
      source.buffer = correct ? kit.correct : kit.incorrect;
      source.connect(kit.context.destination);
      source.start();
    } catch (cause) {
      disableWithError(cause);
    }
  }, [disableWithError, getKit]);

  return { enabled, error, toggle, play };
}
