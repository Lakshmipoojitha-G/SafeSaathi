import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cardStyle, sectionTitle } from "@/components/ui/styles";
import type { Messages } from "@/i18n/types";

type Props = { t: Messages; isInvited: boolean; children: ReactNode };

/** Guides a new son or daughter until the first parent agrees. */
export function SetupSteps({ t, isInvited, children }: Props) {
  const f = t.family;
  const steps = [
    { title: f.setup.signedIn, isDone: true },
    { title: f.setup.invite, isDone: isInvited, body: children },
    { title: f.setup.agree, isDone: false, body: isInvited && <p>{f.setup.agreeNote}</p> },
  ];
  const current = steps.findIndex((step) => !step.isDone);

  return (
    <section className={cardStyle}>
      <h2 className={sectionTitle}>{f.setup.title}</h2>
      <ol className="mt-4 space-y-5">
        {steps.map((step, index) => (
          <li
            key={step.title}
            aria-current={index === current ? "step" : undefined}
            className="flex gap-4"
          >
            <span
              className={`grid size-9 shrink-0 place-items-center rounded-full font-bold ${
                step.isDone
                  ? "bg-teal-900 text-white"
                  : index === current
                    ? "bg-amber-400 text-teal-950"
                    : "bg-slate-200 text-slate-700"
              }`}
            >
              {step.isDone ? <Check role="img" aria-label={f.setup.done} className="size-5" /> : index + 1}
            </span>
            <div className="min-w-0 flex-1 space-y-3 pt-0.5">
              <h3 className="font-bold">{step.title}</h3>
              {step.body}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
