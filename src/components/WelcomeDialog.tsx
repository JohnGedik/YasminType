"use client";

import { useEffect, useRef } from "react";
import type { Messages } from "@/lib/messages";

export function WelcomeDialog({ messages: t, onClose }: { messages: Messages; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  return (
    <dialog ref={ref} className="welcome-dialog modal-card" aria-labelledby="welcome-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); onClose(); } }}>
      <span className="eyebrow">{t.welcomeEyebrow}</span>
      <h2 id="welcome-title">{t.welcomeTitle}</h2>
      <ul className="welcome-list">
        <li>{t.welcomeFingers}</li>
        <li>{t.welcomeScoring}</li>
        <li>{t.welcomeLanguages}</li>
        <li>{t.welcomeLocal}</li>
      </ul>
      <button className="primary-button" type="button" onClick={onClose} autoFocus>{t.welcomeStart}</button>
    </dialog>
  );
}
