import { useEffect, useId, useState, type RefObject } from "react";
import { getFingerZone, type FingerZone } from "@/lib/keyboard";
import { normalizeKey } from "@/lib/locale";
import type { AppLocale, KeystrokeEvent } from "@/lib/types";

type Point = { x: number; y: number };
type KeyboardGeometry = { width: number; height: number; keys: Record<string, Point>; keyWidth: number };

const QWERTY_HOME: Record<FingerZone, string> = { "left-pinky": "a", "left-ring": "s", "left-middle": "d", "left-index": "f", "left-thumb": " ", "right-thumb": " ", "right-index": "j", "right-middle": "k", "right-ring": "l", "right-pinky": ";" };
const HOME_KEYS: Record<AppLocale, Record<FingerZone, string>> = {
  en: QWERTY_HOME, id: QWERTY_HOME, ms: QWERTY_HOME, fil: QWERTY_HOME,
  tr: { "left-pinky": "a", "left-ring": "s", "left-middle": "d", "left-index": "f", "left-thumb": " ", "right-thumb": " ", "right-index": "j", "right-middle": "k", "right-ring": "l", "right-pinky": "ş" },
  az: { "left-pinky": "a", "left-ring": "s", "left-middle": "d", "left-index": "f", "left-thumb": " ", "right-thumb": " ", "right-index": "j", "right-middle": "k", "right-ring": "l", "right-pinky": "ı" },
  es: { "left-pinky": "a", "left-ring": "s", "left-middle": "d", "left-index": "f", "left-thumb": " ", "right-thumb": " ", "right-index": "j", "right-middle": "k", "right-ring": "l", "right-pinky": "ñ" },
};

const HANDS = {
  left: ["left-pinky", "left-ring", "left-middle", "left-index", "left-thumb"],
  right: ["right-pinky", "right-ring", "right-middle", "right-index", "right-thumb"],
} as const satisfies Record<string, readonly FingerZone[]>;

function fingerShape(base: Point, tip: Point, width: number): string {
  const dx = tip.x - base.x;
  const dy = tip.y - base.y;
  const length = Math.hypot(dx, dy) || 1;
  const nx = -dy / length;
  const ny = dx / length;
  const baseRadius = width * 0.5;
  const tipRadius = width * 0.36;
  return `M ${base.x + nx * baseRadius} ${base.y + ny * baseRadius}
    L ${tip.x + nx * tipRadius} ${tip.y + ny * tipRadius}
    Q ${tip.x + dx / length * tipRadius} ${tip.y + dy / length * tipRadius} ${tip.x - nx * tipRadius} ${tip.y - ny * tipRadius}
    L ${base.x - nx * baseRadius} ${base.y - ny * baseRadius} Z`;
}

export function FingerGuide({ keyboardRef, nextKey, lastStroke, strokeId, locale }: {
  keyboardRef: RefObject<HTMLDivElement | null>;
  nextKey: string | undefined;
  lastStroke: KeystrokeEvent | null;
  strokeId: number;
  locale: AppLocale;
}) {
  const [geometry, setGeometry] = useState<KeyboardGeometry | null>(null);
  const maskId = useId();

  useEffect(() => {
    const keyboard = keyboardRef.current;
    if (!keyboard) return;
    const measure = () => {
      const bounds = keyboard.getBoundingClientRect();
      const keys: Record<string, Point> = {};
      let keyWidth = 0;
      keyboard.querySelectorAll<HTMLElement>(".keyboard-key[data-key]").forEach((element) => {
        const key = element.dataset.key;
        if (key === undefined) return;
        const rect = element.getBoundingClientRect();
        keys[key] = { x: rect.left - bounds.left + rect.width / 2, y: rect.top - bounds.top + rect.height * 0.78 };
        if (key === "f") keyWidth = rect.width;
      });
      setGeometry({ width: bounds.width, height: bounds.height, keys, keyWidth });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(keyboard);
    keyboard.querySelectorAll<HTMLElement>(".keyboard-key[data-key]").forEach((key) => observer.observe(key));
    return () => observer.disconnect();
  }, [keyboardRef, locale]);

  if (!geometry) return null;
  const { width, height, keys, keyWidth } = geometry;
  const nextFinger = getFingerZone(nextKey, locale);
  const hitFinger = getFingerZone(lastStroke?.key, locale);
  const targetKey = hitFinger ? lastStroke?.key : nextKey;
  const activeFinger = hitFinger ?? nextFinger;
  const normalizedTarget = targetKey === undefined ? undefined : normalizeKey(targetKey, locale);
  const target = normalizedTarget === undefined ? undefined : keys[locale === "fil" && normalizedTarget === "ñ" ? "n" : normalizedTarget];
  const space = keys[" "];
  if (!space || !keyWidth) return null;

  return (
    <svg className="finger-overlay" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {(["left", "right"] as const).map((side) => {
        const fingers = HANDS[side];
        const home = HOME_KEYS[locale];
        const index = keys[home[`${side}-index`]];
        const ring = keys[home[`${side}-ring`]];
        if (!index || !ring) return null;
        const palmX = (index.x + ring.x) / 2 + (side === "left" ? -0.35 : 0.35) * keyWidth;
        const palmY = space.y - keyWidth * 0.25;
        const palmWidth = keyWidth * 0.85;
        const palmPath = `M ${palmX - palmWidth} ${palmY - keyWidth * 0.15}
          Q ${palmX - palmWidth} ${palmY - keyWidth * 0.48} ${palmX - palmWidth * 0.9} ${palmY - keyWidth * 0.5}
          Q ${palmX} ${palmY - keyWidth * 0.6} ${palmX + palmWidth * 0.9} ${palmY - keyWidth * 0.5}
          Q ${palmX + palmWidth} ${palmY - keyWidth * 0.48} ${palmX + palmWidth} ${palmY - keyWidth * 0.15}
          Q ${palmX + palmWidth} ${palmY + keyWidth * 0.15} ${palmX + palmWidth * 0.65} ${palmY + keyWidth * 0.3}
          L ${palmX + palmWidth * 0.52} ${palmY + keyWidth * 0.48}
          Q ${palmX} ${palmY + keyWidth * 0.56} ${palmX - palmWidth * 0.52} ${palmY + keyWidth * 0.48}
          L ${palmX - palmWidth * 0.65} ${palmY + keyWidth * 0.3}
          Q ${palmX - palmWidth} ${palmY + keyWidth * 0.15} ${palmX - palmWidth} ${palmY - keyWidth * 0.15} Z`;
        const shapes = fingers.flatMap((finger) => {
          const isThumb = finger.endsWith("thumb");
          const homePoint = isThumb
            ? { x: space.x + (side === "left" ? -1.6 : 1.6) * keyWidth, y: space.y }
            : keys[home[finger]];
          if (!homePoint) return [];
          const tip = finger === activeFinger && target && !isThumb ? target : homePoint;
          const baseX = isThumb
            ? palmX + (side === "left" ? 1 : -1) * palmWidth * 0.65
            : palmX + (homePoint.x - palmX) * 0.1;
          const fingerWidth = Math.max(5, keyWidth * (isThumb ? 0.42 : 0.37));
          const base = { x: baseX, y: palmY };
          return [{
            finger, tip, fingerWidth,
            path: fingerShape(base, tip, fingerWidth),
            angle: Math.atan2(tip.y - palmY, tip.x - baseX) * 180 / Math.PI + 90,
          }];
        });
        const palmMask = `${maskId}-${side}`;
        return (
          <g className="finger-hand" key={side}>
            <defs>
              <mask id={palmMask} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
                <rect x="0" y="0" width={width} height={height} fill="white" />
                {shapes.map(({ finger, path }) => <path key={finger} d={path} fill="black" stroke="black" strokeWidth="2" strokeLinejoin="round" />)}
              </mask>
            </defs>
            {shapes.map(({ finger, tip, fingerWidth, angle, path }) => {
              const hit = hitFinger === finger && lastStroke;
              return (
                <g
                  key={hit ? `${finger}-${strokeId}` : finger}
                  className="finger"
                  data-next={nextFinger === finger || undefined}
                  data-hit={hit ? (hit.correct ? "correct" : "incorrect") : undefined}
                >
                  <path className="finger-shape" d={path} />
                  <ellipse className="finger-tip" cx={tip.x} cy={tip.y} rx={fingerWidth * 0.2} ry={fingerWidth * 0.27} transform={`rotate(${angle} ${tip.x} ${tip.y})`} />
                </g>
              );
            })}
            <path className="finger-palm" d={palmPath} />
            <path className="finger-palm-outline" d={palmPath} mask={`url(#${palmMask})`} />
            {[-0.55, 0, 0.55].map((offset) => {
              const x = palmX + keyWidth * offset;
              const y = palmY - keyWidth * 0.32;
              return <path className="finger-knuckle" key={offset} d={`M ${x - keyWidth * 0.09} ${y} Q ${x} ${y - keyWidth * 0.05} ${x + keyWidth * 0.09} ${y}`} strokeWidth={Math.max(0.7, keyWidth * 0.02)} />;
            })}
            <path className="finger-cuff" d={`M ${palmX - palmWidth * 0.53} ${palmY + keyWidth * 0.38} Q ${palmX} ${palmY + keyWidth * 0.48} ${palmX + palmWidth * 0.53} ${palmY + keyWidth * 0.38}`} strokeWidth={keyWidth * 0.14} />
            <g className="finger-flower" transform={`translate(${palmX} ${palmY + keyWidth * 0.38}) scale(${keyWidth * 0.027})`}>
              <circle cx="-3" cy="0" r="3" /><circle cx="3" cy="0" r="3" />
              <circle cx="0" cy="-3" r="3" /><circle cx="0" cy="3" r="3" />
              <circle className="finger-flower-center" r="2" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
