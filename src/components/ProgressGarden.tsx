"use client";

import { useEffect, useState } from "react";
import type { Messages } from "@/lib/messages";
import { JasmineFlower } from "./BrandMark";

const GARDEN_THEME_KEY = "yasmintype.garden.theme";
const GARDEN_THEMES = [
  { id: "jasmine", required: 0 },
  { id: "rose", required: 3 },
  { id: "twilight", required: 8 },
] as const;

export function ProgressGarden({ masteredLevels, unlockedLevel, total, messages: t }: {
  masteredLevels: readonly number[];
  unlockedLevel: number;
  total: number;
  messages: Messages;
}) {
  const [theme, setTheme] = useState<"jasmine" | "rose" | "twilight">("jasmine");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = window.localStorage.getItem(GARDEN_THEME_KEY);
      if (saved === "jasmine" || saved === "rose" || saved === "twilight") setTheme(saved);
      else if (saved !== null) console.warn("YasminType ignored an invalid garden theme.");
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const themeLocked = (theme === "twilight" && masteredLevels.length < 8) || (theme === "rose" && masteredLevels.length < 3);
  const selectedTheme = themeLocked ? "jasmine" : theme;
  return (
    <section className="progress-garden" data-garden-theme={selectedTheme} aria-label={t.garden}>
      <div className="garden-heading"><strong>{t.garden}</strong><span>{t.masteredCount(masteredLevels.length, total)}</span></div>
      <div className="garden-customization" role="group" aria-label={t.gardenColors}>
        {GARDEN_THEMES.map(({ id, required }) => (
          <button key={id} className="garden-theme-choice" type="button" data-palette={id}
            aria-pressed={selectedTheme === id} disabled={!ready || masteredLevels.length < required}
            title={required ? t.gardenThemeRequirement(required) : t.available}
            onClick={() => { setTheme(id); window.localStorage.setItem(GARDEN_THEME_KEY, id); }}>
            <i aria-hidden="true" />{t.gardenThemes[id]}
            {masteredLevels.length < required && <small>{t.gardenThemeRequirement(required)}</small>}
          </button>
        ))}
      </div>
      <p className="garden-theme-hint">{t.gardenThemeHint}</p>
      <div className="garden-decorations" aria-hidden="true">
        {masteredLevels.length >= 3 && <svg className="garden-butterfly" viewBox="0 0 40 30" fill="currentColor"><path d="M20 16C1-7-6 22 18 23M20 16C39-7 46 22 22 23" /><path d="M20 10v16" stroke="var(--ink)" strokeWidth="2" /></svg>}
        {masteredLevels.length >= 8 && <><i className="garden-firefly" /><i className="garden-firefly firefly-two" /></>}
      </div>
      <ol className="garden-bed">
        {Array.from({ length: total }, (_, index) => {
          const id = index + 1;
          const stage = masteredLevels.includes(id) ? "bloom" : id <= unlockedLevel ? "sprout" : "seed";
          return (
            <li key={id} className="garden-plot" title={`${t.level(id)} · ${stage === "bloom" ? t.mastered : stage === "sprout" ? t.available : t.practiceAhead}`}>
              <div key={stage} className="garden-plant" data-stage={stage} aria-hidden="true">
                <i className="garden-stem" /><i className="garden-leaf leaf-left" /><i className="garden-leaf leaf-right" />
                <JasmineFlower className="garden-flower" /><i className="garden-seed" />
              </div>
              <small aria-hidden="true">{id}</small>
              <span className="sr-only">{t.level(id)}: {stage === "bloom" ? t.mastered : stage === "sprout" ? t.available : t.practiceAhead}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
