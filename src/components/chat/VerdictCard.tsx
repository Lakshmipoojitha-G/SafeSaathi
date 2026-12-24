import { OctagonX, SearchCheck, Sparkles, TriangleAlert, Users } from "lucide-react";
import type { Language } from "@/i18n";
import type { Messages } from "@/i18n/types";
import type { CheckResult, Verdict } from "@/types/check";

const styles: Record<
  Verdict,
  { Icon: typeof OctagonX; header: string; border: string }
> = {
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
  t: Messages;
  language: Language;
};

export function VerdictCard({ result, t, language }: Props) {
  const { Icon, header, border } = styles[result.verdict];

  return (
    <div
      className={`message-in max-w-lg overflow-hidden rounded-2xl border-2 bg-white ${border}`}
    >
      <div className={`flex items-center gap-3 px-4 py-3 ${header}`}>
        <Icon aria-hidden className="verdict-icon size-9 shrink-0" />
        <div>
          <p className="font-display text-2xl leading-tight font-bold">
            {t.verdicts[result.verdict]}
          </p>
          {result.scamType && (
            <p className="text-base">{t.scamTypes[result.scamType]}</p>
          )}
        </div>
      </div>
      <div className="space-y-4 px-4 py-4">
        {result.familyAlert && (
          <p
            className={`flex items-start gap-2 rounded-xl px-3 py-2 ${
              result.familyAlert === "sent"
                ? "bg-teal-50 text-teal-950"
                : "bg-amber-100 text-amber-950"
            }`}
          >
            <Users aria-hidden className="mt-1 size-5 shrink-0" />
            {t.familyAlert[result.familyAlert]}
          </p>
        )}
        {result.aiUnavailable && (
          <p className="rounded-xl bg-amber-100 px-3 py-2 text-amber-950">
            {t.aiUnavailable}
          </p>
        )}
        <section>
          <h2 className="font-bold">{t.whatToDo}</h2>
          <ol className="mt-1 list-decimal space-y-1 pl-6 marker:font-bold">
            {result.actions.map((id) => (
              <li key={id}>{t.actions[id]}</li>
            ))}
          </ol>
        </section>
        <section>
          <h2 className="font-bold">{t.why}</h2>
          {result.explanation && (
            <div className="mt-1 mb-3">
              <p>{result.explanation[language]}</p>
              <p className="flex items-center gap-1.5 text-base text-slate-600">
                <Sparkles aria-hidden className="size-4 shrink-0" />
                {t.aiNote}
              </p>
            </div>
          )}
          <ul className="mt-1 list-disc space-y-1 pl-6">
            {result.reasons.map((id) => (
              <li key={id}>{t.reasons[id]}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
