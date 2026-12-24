"use client";

import type { ReactNode } from "react";
import { ExternalLink, Phone, TriangleAlert } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { CallFamily } from "@/components/ui/CallFamily";
import { callButton, cardStyle, pageTitle, plainButton, sectionTitle } from "@/components/ui/styles";
import { messages } from "@/i18n";
import { useLanguage } from "@/i18n/useLanguage";

/** For someone who has just lost money: the most urgent step comes first. */
export function HelpScreen() {
  const language = useLanguage();
  const t = messages[language];
  const p = t.paid;

  return (
    <PageShell t={t} language={language}>
      <h1 className={pageTitle}>{p.title}</h1>
      <p>{p.intro}</p>

      <ol className="space-y-4">
        <Step number={1} title={p.call1930} isUrgent>
          <a href="tel:1930" className={callButton}>
            <Phone aria-hidden className="size-6 shrink-0" />
            {p.call1930Button}
          </a>
          <p>{p.call1930Note}</p>
        </Step>
        <Step number={2} title={p.callBank}>
          <p>{p.callBankNote}</p>
        </Step>
        <Step number={3} title={p.secure}>
          <p>{p.secureNote}</p>
        </Step>
        <Step number={4} title={p.report}>
          <p>{p.reportNote}</p>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noreferrer"
            className={`${plainButton} w-fit`}
          >
            <ExternalLink aria-hidden className="size-5 shrink-0" />
            cybercrime.gov.in
          </a>
        </Step>
      </ol>

      <section className="flex gap-3 rounded-3xl bg-amber-100 p-5 text-amber-950">
        <TriangleAlert aria-hidden className="mt-1 size-6 shrink-0" />
        <div>
          <h2 className="font-bold">{p.secondScam}</h2>
          <p>{p.secondScamNote}</p>
        </div>
      </section>

      <section className={`${cardStyle} space-y-3`}>
        <h2 className={sectionTitle}>{p.notAlone}</h2>
        <CallFamily t={t} />
      </section>
    </PageShell>
  );
}

type StepProps = { number: number; title: string; isUrgent?: boolean; children: ReactNode };

function Step({ number, title, isUrgent = false, children }: StepProps) {
  return (
    <li className={`${cardStyle} flex gap-4 ${isUrgent ? "ring-2 ring-red-700" : ""}`}>
      <span
        aria-hidden
        className={`grid size-10 shrink-0 place-items-center rounded-full font-bold ${
          isUrgent ? "bg-red-700 text-white" : "bg-teal-900 text-white"
        }`}
      >
        {number}
      </span>
      <div className="min-w-0 flex-1 space-y-3">
        <h2 className={sectionTitle}>{title}</h2>
        {children}
      </div>
    </li>
  );
}
