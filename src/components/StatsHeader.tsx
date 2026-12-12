import type { Messages } from "@/lib/messages";

interface StatsHeaderProps {
  levelId: number;
  targetWpm: number;
  wpm: number;
  accuracy: number;
  errors: number;
  streak: number;
  started: boolean;
  messages: Messages;
}

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="stat-item">
      <span className="stat-label">{label}</span>
      <span className={accent ? "stat-value stat-value-gold" : "stat-value"}>{value}</span>
    </div>
  );
}

export function StatsHeader({
  levelId,
  targetWpm,
  wpm,
  accuracy,
  errors,
  streak,
  started,
  messages: t,
}: StatsHeaderProps) {
  return (
    <section className="stats-header" aria-label={t.lessonStats}>
      <div className="level-chip">
        <span className="level-number">{String(levelId).padStart(2, "0")}</span>
        <span>
          <small>{t.currentLesson}</small>
          <strong>{t.level(levelId)}</strong>
        </span>
      </div>
      <div className="stats-grid">
        <Stat label={started ? t.liveWpm : t.wpmTarget} value={`${started ? wpm : targetWpm}`} accent={started && wpm >= targetWpm} />
        <Stat label={t.accuracy} value={`${accuracy}%`} accent={accuracy >= 95} />
        <Stat label={t.errors} value={String(errors)} />
        <Stat label={t.dayStreak} value={t.days(streak)} accent={streak > 0} />
      </div>
    </section>
  );
}

