"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import type { Language } from "@/i18n";
import type { Messages } from "@/i18n/types";
import { AppHeader } from "./AppHeader";

type Props = { t: Messages; language: Language; isWide?: boolean; children: ReactNode };

/** The header and footer every page shares. */
export function PageShell({ t, language, isWide = false, children }: Props) {
  const isHelpPage = usePathname() === "/help";

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col text-lg leading-relaxed text-slate-900 lg:px-8">
      <AppHeader t={t} language={language} />
      <main
        className={`mx-auto w-full flex-1 px-4 pb-10 lg:px-0 ${isWide ? "" : "max-w-2xl space-y-4"}`}
      >
        {children}
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-teal-950/15 px-4 py-5 text-base lg:px-0">
        <p className="max-w-prose text-slate-700">{t.notice}</p>
        <Link
          href="/privacy"
          className="flex min-h-11 items-center font-bold text-teal-900 underline underline-offset-4 sm:ml-auto"
        >
          {t.privacyPage.title}
        </Link>
        {!isHelpPage && (
          <Link
            href="/help"
            className="flex min-h-11 items-center gap-2 font-bold text-red-800 underline underline-offset-4"
          >
            <Phone aria-hidden className="size-5 shrink-0" />
            {t.paidLink}
          </Link>
        )}
      </footer>
    </div>
  );
}
