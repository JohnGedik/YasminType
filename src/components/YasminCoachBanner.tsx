import type { CoachMessage } from "@/lib/types";
import type { Messages } from "@/lib/messages";
import { JasmineFlower } from "./BrandMark";

interface YasminCoachBannerProps {
  message: CoachMessage;
  messages: Messages;
  combo: number;
}

export function YasminCoachBanner({ message, messages, combo }: YasminCoachBannerProps) {
  return (
    <section className="coach-banner" data-tone={message.tone} aria-live="polite">
      <div key={`${message.tone}-${Math.floor(combo / 10)}`} className="coach-avatar" data-mood={message.tone === "celebration" || combo >= 10 ? "cheer" : message.tone} aria-hidden="true">
        <i className="coach-arm arm-left" /><i className="coach-arm arm-right" />
        <div className="coach-face">
          <span className="coach-eye" />
          <span className="coach-eye" />
          <span className="coach-cheek cheek-left" /><span className="coach-cheek cheek-right" />
          <span className="coach-smile" />
        </div>
        <JasmineFlower className="coach-flower" />
      </div>
      <div key={`${message.tone}-${message.title}`} className="coach-speech min-w-0">
        <div className="coach-label">{messages.coach}</div>
        <h2>{message.title}</h2>
        <p>{message.message}</p>
      </div>
    </section>
  );
}

