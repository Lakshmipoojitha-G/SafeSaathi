"use client";

import { ChatPanel } from "@/components/chat/ChatPanel";
import { messages } from "@/i18n";
import { useLanguage } from "@/i18n/useLanguage";
import { AppHeader } from "./AppHeader";
import { ScanIllustration } from "./ScanIllustration";

export function HomeScreen() {
  const language = useLanguage();
  const t = messages[language];

  return (
    <div className="mx-auto flex h-dvh max-w-7xl flex-col lg:px-8 lg:pb-8">
      <AppHeader t={t} language={language} />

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
