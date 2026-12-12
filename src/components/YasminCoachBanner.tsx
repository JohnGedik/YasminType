import type { CoachMessage } from "@/lib/types";
import type { Messages } from "@/lib/messages";
import { JasmineFlower } from "./BrandMark";

interface YasminCoachBannerProps {
  message: CoachMessage;
  messages: Messages;
}

export function YasminCoachBanner({ message, messages }: YasminCoachBannerProps) {
  return (
    <section className="coach-banner" data-tone={message.tone} aria-live="polite">
      <div className="coach-avatar" aria-hidden="true">
        <div className="coach-face">
          <span className="coach-eye" />
          <span className="coach-eye" />
          <span className="coach-smile" />
        </div>
        <JasmineFlower className="coach-flower" />
      </div>
      <div className="min-w-0">
        <div className="coach-label">{messages.coach}</div>
        <h2>{message.title}</h2>
        <p>{message.message}</p>
      </div>
    </section>
  );
}

