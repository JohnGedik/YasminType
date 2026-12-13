import { comboMultiplier, rhythmConsistency, type GameFeedback } from "@/lib/gameFeedback";
import type { Messages } from "@/lib/messages";

export function GameFeedbackBar({ feedback, active, messages: t }: {
  feedback: GameFeedback;
  active: boolean;
  messages: Messages;
}) {
  const multiplier = comboMultiplier(feedback.combo);
  const rhythm = active ? rhythmConsistency(feedback.timestamps) : 0;
  const milestone = feedback.combo === 10 || feedback.combo === 25 || (feedback.combo > 0 && feedback.combo % 50 === 0);
  return (
    <div className="game-feedback" data-hot={feedback.combo >= 10 || undefined}>
      <span className="combo-count">
        <svg className="combo-flame" viewBox="0 0 24 28" fill="currentColor" aria-hidden="true">
          <path d="M13 1c2 7-2 9-2 13 3-1 5-4 6-6 4 5 6 9 4 14-2 5-9 7-14 3C0 20 4 12 7 8c-1 5 1 7 2 8-1-6 3-10 4-15Z" />
        </svg>
        <span>{t.combo} <b>{feedback.combo}</b></span>
        <span className="combo-multiplier" title={t.visualRewards}>{multiplier}×</span>
      </span>
      <div className="rhythm-guide">
        <span>{t.rhythm}</span>
        <div role="meter" aria-label={t.rhythm} aria-valuemin={0} aria-valuemax={100} aria-valuenow={rhythm}
          aria-valuetext={rhythm ? `${rhythm}%` : t.findRhythm}>
          <i style={{ width: `${rhythm}%` }} />
        </div>
      </div>
      <span className="combo-best">{t.bestCombo(feedback.bestCombo)}</span>
      {milestone && <span key={feedback.combo} className="combo-milestone" role="status">{t.comboCelebration(feedback.combo)}</span>}
    </div>
  );
}
