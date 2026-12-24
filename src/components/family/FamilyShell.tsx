"use client";

import type { ReactNode } from "react";
import { AppHeader } from "@/components/home/AppHeader";
import type { Language } from "@/i18n";
import type { Messages } from "@/i18n/types";

type Props = { t: Messages; language: Language; children: ReactNode };

export function FamilyShell({ t, language, children }: Props) {
  return (
    <div className="mx-auto min-h-dvh max-w-7xl text-lg leading-relaxed text-slate-900 lg:px-8">
      <AppHeader t={t} language={language} />
      <main className="mx-auto max-w-2xl space-y-4 px-4 pb-10">{children}</main>
    </div>
  );
}

export const cardStyle = "rounded-3xl border border-teal-950/15 bg-white p-5";
export const mainButton =
  "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-teal-900 px-5 font-bold text-white transition hover:bg-teal-800 active:scale-95 disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-600";
export const plainButton =
  "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-teal-800/40 bg-white px-4 text-base font-semibold text-teal-900 transition hover:border-teal-800 hover:bg-teal-50 active:scale-95 disabled:opacity-60";

export function Problem({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-xl bg-amber-100 px-3 py-2 text-amber-950">
      {children}
    </p>
  );
}
