"use client";

import { useState } from "react";
import { Problem } from "@/components/ui/Problem";
import { mainButton, plainButton } from "@/components/ui/styles";
import type { Messages } from "@/i18n/types";

type Props = {
  t: Messages;
  label: string;
  question: string;
  onConfirm: () => Promise<unknown>;
};

/** Asks once more before something that can't be undone. */
export function ConfirmButton({ t, label, question, onConfirm }: Props) {
  const [isAsking, setIsAsking] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  if (!isAsking) {
    return (
      <button type="button" className={plainButton} onClick={() => setIsAsking(true)}>
        {label}
      </button>
    );
  }

  async function confirm() {
    setIsBusy(true);
    setHasFailed(false);
    try {
      await onConfirm();
      setIsAsking(false);
    } catch {
      setHasFailed(true);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="w-full space-y-2">
      <p>{question}</p>
      {hasFailed && <Problem>{t.family.actionError}</Problem>}
      <div className="flex gap-2">
        <button type="button" className={mainButton} disabled={isBusy} onClick={confirm}>
          {t.family.confirm}
        </button>
        <button
          type="button"
          className={plainButton}
          disabled={isBusy}
          onClick={() => setIsAsking(false)}
        >
          {t.family.cancel}
        </button>
      </div>
    </div>
  );
}
