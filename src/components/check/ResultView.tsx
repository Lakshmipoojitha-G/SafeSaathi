"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { OctagonX, RotateCcw, SearchCheck, Sparkles, TriangleAlert, Users } from "lucide-react";
import { CallFamily } from "@/components/ui/CallFamily";
import { cardStyle, plainButton, sectionTitle } from "@/components/ui/styles";
import type { Language } from "@/i18n";
import type { Messages } from "@/i18n/types";
import type { CheckResult, Verdict } from "@/types/check";

const styles: Record<Verdict, { Icon: typeof OctagonX; header: string; border: string }> = {
  scam: {
    Icon: OctagonX,
    header: "bg-red-700 text-white",
    border: "border-red-700",
  },
  suspicious: {
    Icon: TriangleAlert,
    header: "bg-amber-300 text-amber-950",
    border: "border-amber-400",
  },
  // Not green: green would read as "safe", which we never promise.
  no_signs: {
    Icon: SearchCheck,
    header: "bg-slate-600 text-white",
    border: "border-slate-600",
  },
};

type Props = {
  result: Extract<CheckResult, { kind: "verdict" }>;
  text: string;
  t: Messages;
  language: Language;
  onAgain: () => void;
};

/** The answer first, then the one thing to do now, then everything else. */
export function ResultView({ result, text, t, language, onAgain }: Props) {
  const { Icon, header, border } = styles[result.verdict];
  const [firstAction, ...otherActions] = result.actions;
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // Screen readers start at the answer, and a long message never hides it.
    window.scrollTo({ top: 0 });
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <section className={`message-in overflow-hidden rounded-3xl border-2 bg-white ${border}`}>
        <div className={`flex items-center gap-4 px-5 py-5 sm:px-6 ${header}`}>
          <Icon aria-hidden className="verdict-icon size-14 shrink-0" />
          <div>
            <h1
              ref={titleRef}
              tabIndex={-1}
              className="font-display text-3xl leading-tight font-bold outline-none sm:text-4xl"
            >
              {t.verdicts[result.verdict]}
            </h1>
            {result.scamType && <p>{t.scamTypes[result.scamType]}</p>}
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {result.aiUnavailable && (
            <p className="rounded-xl bg-amber-100 px-3 py-2 text-amber-950">{t.aiUnavailable}</p>
          )}
          <div>
            <h2 className="text-base font-bold text-slate-700">{t.whatToDo}</h2>
            <p className="text-2xl leading-snug font-bold">{t.actions[firstAction]}</p>
            {otherActions.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-6">
                {otherActions.map((id) => (
                  <li key={id}>{t.actions[id]}</li>
                ))}
              </ul>
            )}
          </div>
          <CallFamily t={t} />
          {result.familyAlert && (
            <p
              className={`flex items-start gap-2 rounded-xl px-3 py-2 text-base ${
                result.familyAlert === "sent"
                  ? "bg-teal-50 text-teal-950"
                  : "bg-amber-100 text-amber-950"
              }`}
            >
              <Users aria-hidden className="mt-0.5 size-5 shrink-0" />
              {t.familyAlert[result.familyAlert]}
            </p>
          )}
          {result.verdict !== "no_signs" && (
            <Link href="/help" className="flex min-h-11 w-fit items-center text-base font-bold text-red-800 underline underline-offset-4">
              {t.paidLink}
            </Link>
          )}
        </div>
      </section>

      <section className={`${cardStyle} space-y-3`}>
        <h2 className={sectionTitle}>{t.why}</h2>
        {result.explanation && (
          <div>
            <p>{result.explanation[language]}</p>
            <p className="flex items-center gap-1.5 text-base text-slate-600">
              <Sparkles aria-hidden className="size-4 shrink-0" />
              {t.aiNote}
            </p>
          </div>
        )}
        <ul className="list-disc space-y-1 pl-6">
          {result.reasons.map((id) => (
            <li key={id}>{t.reasons[id]}</li>
          ))}
        </ul>
        <details>
          <summary className="min-h-11 cursor-pointer content-center text-base font-semibold text-teal-900 underline underline-offset-4">
            {t.check.yourMessage}
          </summary>
          <p className="rounded-2xl bg-slate-100 px-4 py-3 text-base wrap-anywhere whitespace-pre-wrap">
            {text}
          </p>
        </details>
      </section>

      <button type="button" className={`${plainButton} w-full`} onClick={onAgain}>
        <RotateCcw aria-hidden className="size-5 shrink-0" />
        {t.check.again}
      </button>
    </>
  );
}
