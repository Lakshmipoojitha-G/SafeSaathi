"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeIndianRupee,
  BriefcaseBusiness,
  Gift,
  HeartPulse,
  Landmark,
  Package,
  Phone,
  Siren,
  Users,
  Zap,
} from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { mainButton, plainButton } from "@/components/ui/styles";
import { messages } from "@/i18n";
import { useLanguage } from "@/i18n/useLanguage";
import type { ScamType } from "@/types/check";
import { ExampleCheck } from "./ExampleCheck";
import { ScanIllustration } from "./ScanIllustration";

const scamIcons: Record<ScamType, typeof Siren> = {
  digital_arrest: Siren,
  bank_kyc: Landmark,
  upi: BadgeIndianRupee,
  courier: Package,
  electricity: Zap,
  lottery: Gift,
  job_loan: BriefcaseBusiness,
  family_emergency: HeartPulse,
};

const bigTitle = "font-display text-3xl leading-tight font-bold text-balance text-teal-950";

export function WelcomeScreen() {
  const language = useLanguage();
  const t = messages[language];
  const w = t.welcome;

  return (
    <PageShell t={t} language={language} isWide>
      <section className="grid items-center gap-8 pt-2 pb-10 lg:grid-cols-[6fr_5fr] lg:gap-14 lg:pt-8 lg:pb-16">
        <div>
          <h1 className="font-display text-4xl leading-tight font-bold text-balance text-teal-950 sm:text-5xl">
            {w.title}
          </h1>
          <p className="mt-4 max-w-prose text-xl">{w.intro}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/check" className={`${mainButton} min-h-14 text-xl`}>
              {w.checkButton}
              <ArrowRight aria-hidden className="size-5 shrink-0" />
            </Link>
            <Link href="/family" className={`${plainButton} min-h-14 text-lg`}>
              <Users aria-hidden className="size-5 shrink-0" />
              {w.familyButton}
            </Link>
          </div>
        </div>
        <ExampleCheck t={t} />
      </section>

      <Link
        href="/help"
        className="flex items-center gap-4 rounded-3xl border-2 border-red-700 bg-white p-5 transition hover:bg-red-50"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-red-700 text-white">
          <Phone aria-hidden className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xl font-bold text-red-800">{t.paidLink}</span>
          <span className="block">{w.paidNote}</span>
        </span>
        <ArrowRight aria-hidden className="size-6 shrink-0 text-red-800" />
      </Link>

      <section className="mt-10 grid items-center gap-8 rounded-3xl bg-teal-900 p-6 text-white sm:p-10 lg:mt-16 lg:grid-cols-[3fr_2fr]">
        <div>
          <h2 className="font-display text-3xl leading-tight font-bold text-balance">
            {w.familyTitle}
          </h2>
          <ol className="mt-5 space-y-4">
            {w.familySteps.map((step, index) => (
              <li key={step} className="flex items-start gap-4">
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-amber-400 font-bold text-teal-950"
                >
                  {index + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-teal-50">{w.familyPrivacy}</p>
          <Link
            href="/family"
            className="mt-6 flex min-h-12 w-fit items-center gap-2 rounded-2xl bg-amber-400 px-5 font-bold text-teal-950 transition hover:bg-amber-300 active:scale-95"
          >
            {w.familyButton}
            <ArrowRight aria-hidden className="size-5 shrink-0" />
          </Link>
        </div>
        <ScanIllustration className="mx-auto w-full max-w-sm" />
      </section>

      <section className="mt-10 lg:mt-16">
        <h2 className={bigTitle}>{w.scamsTitle}</h2>
        <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">
          {(Object.keys(scamIcons) as ScamType[]).map((type) => {
            const Icon = scamIcons[type];
            return (
              <li
                key={type}
                className="flex items-center gap-3 border-b border-teal-950/15 py-3 font-semibold"
              >
                <Icon aria-hidden className="size-6 shrink-0 text-teal-800" />
                {t.scamTypes[type]}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-base text-slate-700">{w.scamsNote}</p>
      </section>
    </PageShell>
  );
}
