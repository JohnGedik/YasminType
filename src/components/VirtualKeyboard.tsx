import type { AppLocale, KeystrokeEvent } from "@/lib/types";
import type { Messages } from "@/lib/messages";
import { KEYBOARD_ROWS } from "@/lib/keyboard";
import { normalizeKey } from "@/lib/locale";

const FINGER_ZONES: Record<string, string> = {
  "`": "left-pinky",
  "1": "left-pinky",
  q: "left-pinky",
  a: "left-pinky",
  z: "left-pinky",
  "2": "left-ring",
  w: "left-ring",
  s: "left-ring",
  x: "left-ring",
  "3": "left-middle",
  e: "left-middle",
  d: "left-middle",
  c: "left-middle",
  "4": "left-index",
  "5": "left-index",
  r: "left-index",
  t: "left-index",
  f: "left-index",
  g: "left-index",
  v: "left-index",
  b: "left-index",
  "6": "right-index",
  "7": "right-index",
  y: "right-index",
  u: "right-index",
  h: "right-index",
  j: "right-index",
  n: "right-index",
  m: "right-index",
  "8": "right-middle",
  i: "right-middle",
  k: "right-middle",
  ",": "right-middle",
  "9": "right-ring",
  o: "right-ring",
  l: "right-ring",
  ".": "right-ring",
  "0": "right-pinky",
  p: "right-pinky",
  ";": "right-pinky",
  "/": "right-pinky",
  "-": "right-pinky",
  "=": "right-pinky",
  "[": "right-pinky",
  "]": "right-pinky",
  "ı": "right-middle",
  "ğ": "right-pinky",
  "ü": "right-pinky",
  "ş": "right-pinky",
  "ö": "right-middle",
  "ç": "right-ring",
  "*": "right-pinky",
  "<": "left-pinky",
};

const AZERBAIJANI_FINGER_ZONES: Record<string, string> = {
  ü: "left-ring",
  ı: "right-pinky",
  ə: "right-pinky",
  ö: "right-pinky",
  ç: "right-middle",
  ş: "right-ring",
  ".": "right-pinky",
};

const SPANISH_FINGER_ZONES: Record<string, string> = {
  ñ: "right-pinky",
  "á": "left-pinky",
  "é": "left-middle",
  "í": "right-middle",
  "ó": "right-ring",
  "ú": "right-ring",
  "ü": "right-middle",
};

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

  return (
    <section className="keyboard-wrap" aria-label={t.keyboard}>
      <div className="keyboard-caption">
        <span>{t.keyboardGuide}</span>
        <span className="keyboard-legend">
          <i className="legend-dot legend-next" /> {t.nextKey}
          <i className="legend-dot legend-unlocked" /> {t.unlocked}
        </span>
      </div>
      <div className="keyboard" data-combo={combo >= 10 || undefined}>
        {KEYBOARD_ROWS[locale].map((row, rowIndex) => (
          <div className={`keyboard-row keyboard-row-${rowIndex}`} key={row.join("")}>
            {row.map((key) => {
              const normalizedNext = nextKey && normalizeKey(nextKey, locale);
              const isNext = normalizedNext === key;
              const isUnlocked = unlocked.has(key);
              const flash =
                lastStroke && normalizeKey(lastStroke.key, locale) === key
                  ? lastStroke.correct
                    ? "correct"
                    : "incorrect"
                  : undefined;

              return (
                <div
                  className="keyboard-key"
                  data-zone={locale === "az" ? AZERBAIJANI_FINGER_ZONES[key] ?? FINGER_ZONES[key] : locale === "es" ? SPANISH_FINGER_ZONES[key] ?? FINGER_ZONES[key] : locale === "tr" && (key === "i" || key === ",") ? "right-pinky" : FINGER_ZONES[key]}
                  data-state={flash}
                  data-next={isNext || undefined}
                  data-locked={!isUnlocked || undefined}
                  key={key}
                  aria-label={`${key}${key === "f" || key === "j" ? `, ${t.homeKey}` : ""}`}
                >
                  <span key={flash ? `label-${strokeId}` : "rest"} className={flash ? `key-label hit-${flash}` : "key-label"}>{key.toLocaleUpperCase(locale)}</span>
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
        </div>
      </div>
      {t.keyboardHint && <p className="keyboard-layout-hint">{t.keyboardHint}</p>}
    </section>
  );
}

