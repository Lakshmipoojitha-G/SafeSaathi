"use client";

import { useEffect } from "react";
import { ShieldCheck } from "lucide-react";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { messages } from "@/i18n";
import { useLanguage } from "@/i18n/useLanguage";
import { LanguageSwitch } from "./LanguageSwitch";
import { ScanIllustration } from "./ScanIllustration";

export function HomeScreen() {
  const language = useLanguage();
  const t = messages[language];

  useEffect(() => {
    // Lets screen readers pronounce the page in the right language.
    document.documentElement.lang = language;
  }, [language]);

  return (
    <div className="mx-auto flex h-dvh max-w-7xl flex-col lg:px-8 lg:pb-8">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 lg:px-0 lg:py-5">
        <div className="flex items-center gap-2 text-teal-950">
          <ShieldCheck aria-hidden className="size-8 text-teal-800" />
          <span className="font-display text-2xl font-bold">SafeSaathi</span>
        </div>
        <div className="w-full sm:w-auto">
          <LanguageSwitch />
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[5fr_6fr] lg:gap-6">
        <aside className="hidden flex-col justify-center gap-6 overflow-y-auto rounded-3xl bg-teal-900 p-10 text-white lg:flex">
          <ScanIllustration className="mx-auto w-full max-w-xs" />
          <div>
            <h1 className="font-display text-4xl leading-tight font-bold text-balance">
              {t.headline}
            </h1>
            <p className="mt-3 text-lg text-teal-50">{t.intro}</p>
          </div>
          <ol className="space-y-3 text-lg">
            {t.steps.map((step, index) => (
              <li key={step} className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-amber-400 font-bold text-teal-950">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </aside>

        <ChatPanel
          t={t}
          language={language}
          banner={
            <div className="flex items-center gap-2 rounded-3xl bg-teal-900 py-3 pr-2 pl-5 text-white lg:hidden">
              <h1 className="font-display flex-1 text-xl leading-snug font-bold">
                {t.headline}
              </h1>
              <ScanIllustration className="w-36 shrink-0" />
            </div>
          }
        />
      </div>
    </div>
  );
}
