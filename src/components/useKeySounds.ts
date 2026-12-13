"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SOUND_STORAGE_KEY } from "@/lib/progress";
import { createAmbientSamples, createTypewriterSamples } from "@/lib/typewriterSound";

interface SoundKit {
  context: AudioContext;
  correct: AudioBuffer;
  incorrect: AudioBuffer;
  ambience: AudioBuffer;
  keyGain: GainNode;
  ambientGain: GainNode;
}

const AMBIENT_STORAGE_KEY = "yasmintype.sound.ambient";
const KEY_VOLUME_STORAGE_KEY = "yasmintype.sound.volume";
const AMBIENT_VOLUME_STORAGE_KEY = "yasmintype.sound.ambient.volume";

function makeClick(context: AudioContext, correct: boolean): AudioBuffer {
  const samples = createTypewriterSamples(context.sampleRate, correct);
  const buffer = context.createBuffer(1, samples.length, context.sampleRate);
  buffer.getChannelData(0).set(samples);
  return buffer;
}

export function useKeySounds(practicing: boolean) {
  const [enabled, setEnabled] = useState(false);
  const [ambientEnabled, setAmbientEnabled] = useState(false);
  const [keyVolume, setKeyVolume] = useState(0.7);
  const [ambientVolume, setAmbientVolume] = useState(0.35);
  const [visible, setVisible] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const kitRef = useRef<SoundKit | null>(null);
  const enabledRef = useRef(false);
  const ambientRef = useRef(false);
  const volumeRef = useRef({ key: 0.7, ambient: 0.35 });

  const disableWithError = useCallback((cause: unknown) => {
    console.error("YasminType could not play practice sounds:", cause);
    enabledRef.current = false;
    ambientRef.current = false;
    setEnabled(false);
    setAmbientEnabled(false);
    window.localStorage.setItem(SOUND_STORAGE_KEY, "off");
    window.localStorage.setItem(AMBIENT_STORAGE_KEY, "off");
    setError("Practice sounds are unavailable. Check your browser audio settings and try again.");
  }, []);

  const getKit = useCallback((): SoundKit | null => {
    try {
      if (!kitRef.current) {
        if (!window.AudioContext) throw new Error("Web Audio is not supported.");
        const context = new AudioContext();
        const keyGain = context.createGain();
        const ambientGain = context.createGain();
        keyGain.gain.value = volumeRef.current.key;
        ambientGain.gain.value = volumeRef.current.ambient;
        keyGain.connect(context.destination);
        ambientGain.connect(context.destination);
        const samples = createAmbientSamples(context.sampleRate);
        const ambience = context.createBuffer(1, samples.length, context.sampleRate);
        ambience.getChannelData(0).set(samples);
        kitRef.current = {
          context,
          correct: makeClick(context, true),
          incorrect: makeClick(context, false),
          ambience,
          keyGain,
          ambientGain,
        };
      }
      return kitRef.current;
    } catch (cause) {
      disableWithError(cause);
      return null;
    }
  }, [disableWithError]);

  useEffect(() => {
    const updateVisibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", updateVisibility);
    const timer = window.setTimeout(() => {
      updateVisibility();
      if (window.localStorage.getItem(SOUND_STORAGE_KEY) === "on") {
        enabledRef.current = true;
        setEnabled(true);
      }
      const savedAmbient = window.localStorage.getItem(AMBIENT_STORAGE_KEY) === "on";
      ambientRef.current = savedAmbient;
      setAmbientEnabled(savedAmbient);
      for (const [storageKey, channel] of [[KEY_VOLUME_STORAGE_KEY, "key"], [AMBIENT_VOLUME_STORAGE_KEY, "ambient"]] as const) {
        const saved = window.localStorage.getItem(storageKey);
        if (saved === null) continue;
        const volume = Number(saved);
        if (!Number.isFinite(volume) || volume < 0 || volume > 1) {
          console.warn("YasminType ignored an invalid stored sound volume:", storageKey);
          continue;
        }
        volumeRef.current[channel] = volume;
        if (channel === "key") setKeyVolume(volume);
        else setAmbientVolume(volume);
      }
    }, 0);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", updateVisibility);
      if (kitRef.current) {
        void kitRef.current.context.close().catch(console.error);
        kitRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!ambientEnabled || !practicing || !visible) return;
    let source: AudioBufferSourceNode | null = null;
    const timer = window.setTimeout(() => {
      const kit = getKit();
      if (!kit) return;
      try {
        source = kit.context.createBufferSource();
        source.buffer = kit.ambience;
        source.loop = true;
        source.connect(kit.ambientGain);
        source.start();
      } catch (cause) {
        source?.disconnect();
        source = null;
        disableWithError(cause);
      }
    }, 0);
    return () => {
      window.clearTimeout(timer);
      if (source) {
        source.stop();
        source.disconnect();
      }
    };
  }, [ambientEnabled, practicing, visible, getKit, disableWithError]);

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

  const toggleAmbient = useCallback(() => {
    const next = !ambientRef.current;
    if (next) {
      const kit = getKit();
      if (!kit) return;
      if (kit.context.state === "suspended") void kit.context.resume().catch(disableWithError);
    }
    ambientRef.current = next;
    setAmbientEnabled(next);
    setError(null);
    window.localStorage.setItem(AMBIENT_STORAGE_KEY, next ? "on" : "off");
  }, [disableWithError, getKit]);

  const changeVolume = useCallback((channel: "key" | "ambient", volume: number) => {
    if (!Number.isFinite(volume) || volume < 0 || volume > 1) {
      disableWithError(new Error("Invalid sound volume"));
      return;
    }
    volumeRef.current[channel] = volume;
    if (channel === "key") setKeyVolume(volume);
    else setAmbientVolume(volume);
    window.localStorage.setItem(channel === "key" ? KEY_VOLUME_STORAGE_KEY : AMBIENT_VOLUME_STORAGE_KEY, String(volume));
    const kit = kitRef.current;
    if (kit) {
      try {
        const gain = channel === "key" ? kit.keyGain : kit.ambientGain;
        gain.gain.setTargetAtTime(volume, kit.context.currentTime, 0.025);
      } catch (cause) {
        disableWithError(cause);
      }
    }
  }, [disableWithError]);

  const play = useCallback((correct: boolean) => {
    if (!enabledRef.current && !ambientRef.current) return;
    const kit = getKit();
    if (!kit) return;
    try {
      if (kit.context.state === "suspended") {
        void kit.context.resume().catch(disableWithError);
      }
      if (enabledRef.current) {
        const source = kit.context.createBufferSource();
        source.buffer = correct ? kit.correct : kit.incorrect;
        source.connect(kit.keyGain);
        source.onended = () => source.disconnect();
        source.start();
      }
    } catch (cause) {
      disableWithError(cause);
    }
  }, [disableWithError, getKit]);

  return {
    enabled, error, toggle, play, ambientEnabled, toggleAmbient, keyVolume, ambientVolume,
    changeKeyVolume: (volume: number) => changeVolume("key", volume),
    changeAmbientVolume: (volume: number) => changeVolume("ambient", volume),
  };
}
