import type { AppLocale, KeystrokeEvent } from "@/lib/types";
import type { Messages } from "@/lib/messages";
import { getFingerZone, KEYBOARD_ROWS } from "@/lib/keyboard";
import { normalizeKey } from "@/lib/locale";
import { useRef, useState } from "react";
import { FingerGuide } from "./FingerGuide";

interface VirtualKeyboardProps {
  unlockedKeys: readonly string[];
  nextKey: string | undefined;
  lastStroke: KeystrokeEvent | null;
  strokeId: number;
  combo: number;
  locale: AppLocale;
  messages: Messages;
}

export function VirtualKeyboard({
  unlockedKeys,
  nextKey,
  lastStroke,
  strokeId,
  combo,
  locale,
  messages: t,
}: VirtualKeyboardProps) {
  const unlocked = new Set(unlockedKeys);
  const [showFingers, setShowFingers] = useState(true);
  const keyboardRef = useRef<HTMLDivElement>(null);
  const nextFinger = getFingerZone(nextKey, locale);

  return (
    <section className="keyboard-wrap" aria-label={t.keyboard}>
      <div className="keyboard-caption">
        <span>{t.keyboardGuide}</span>
        <span className="keyboard-legend">
          <i className="legend-dot legend-next" /> {t.nextKey}
          <i className="legend-dot legend-unlocked" /> {t.unlocked}
        </span>
      </div>
      <div ref={keyboardRef} className="keyboard" data-combo={combo >= 10 || undefined}>
        {KEYBOARD_ROWS[locale].map((row, rowIndex) => (
          <div className={`keyboard-row keyboard-row-${rowIndex}`} key={row.join("")}>
            {row.map((key) => {
              const normalizedNext = nextKey && normalizeKey(nextKey, locale);
              const isNext = normalizedNext === key || (locale === "fil" && normalizedNext === "ñ" && key === "n");
              const isUnlocked = unlocked.has(key) || (locale === "fil" && key === "n" && unlocked.has("ñ"));
              const flash =
                lastStroke && (normalizeKey(lastStroke.key, locale) === key ||
                  (locale === "fil" && normalizeKey(lastStroke.key, locale) === "ñ" && key === "n"))
                  ? lastStroke.correct
                    ? "correct"
                    : "incorrect"
                  : undefined;

              return (
                <div
                  className="keyboard-key"
                  data-key={key}
                  data-zone={getFingerZone(key, locale)}
                  data-state={flash}
                  data-next={isNext || undefined}
                  data-locked={!isUnlocked || undefined}
                  key={key}
                  aria-label={`${key}${key === "f" || key === "j" ? `, ${t.homeKey}` : ""}`}
                >
                  <span key={flash ? `label-${strokeId}` : "rest"} className={flash ? `key-label hit-${flash}` : "key-label"}>{locale === "fil" && key === "n" && unlocked.has("ñ") ? "N · Ñ" : key.toLocaleUpperCase(locale)}</span>
                  {flash && <span key={`effect-${strokeId}`} className="key-effects" data-hit={flash} aria-hidden="true"><i className="key-ripple" /><i className="key-spark" /><i className="key-spark" /><i className="key-spark" /><i className="key-spark" /></span>}
                  {(key === "f" || key === "j") && <i className="home-bump" />}
                </div>
              );
            })}
          </div>
        ))}
        <div className="keyboard-row space-row">
          <div
            className="keyboard-key space-key"
            data-key=" "
            data-next={nextKey === " " || undefined}
            data-state={
              lastStroke?.key === " "
                ? lastStroke.correct
                  ? "correct"
                  : "incorrect"
                : undefined
            }
          >
            {t.space}
            {lastStroke?.key === " " && <span key={strokeId} className="key-effects" data-hit={lastStroke.correct ? "correct" : "incorrect"} aria-hidden="true"><i className="key-ripple" /><i className="key-spark" /><i className="key-spark" /><i className="key-spark" /><i className="key-spark" /></span>}
          </div>
          {showFingers && <FingerGuide keyboardRef={keyboardRef} nextKey={nextKey} lastStroke={lastStroke} strokeId={strokeId} locale={locale} />}
        </div>
      </div>
      <div className="finger-guide">
        <button className="finger-guide-toggle" type="button" aria-pressed={showFingers} onMouseDown={(event) => event.preventDefault()} onClick={() => setShowFingers((shown) => !shown)}>
          {t.fingerGuide}
        </button>
        {showFingers && (
          <div className="finger-guide-copy">
            {nextFinger && <strong>{t.suggestedFinger(t.fingerNames[nextFinger])}</strong>}
            <span>{t.fingerGuideNote}</span>
          </div>
        )}
      </div>
      {t.keyboardHint && <p className="keyboard-layout-hint">{t.keyboardHint}</p>}
    </section>
  );
}

