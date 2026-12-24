"use client";

import { languageNames, languages, messages } from "@/i18n";
import { setLanguage, useLanguage } from "@/i18n/useLanguage";

export function LanguageSwitch() {
  const active = useLanguage();

  return (
    <div
      role="group"
      aria-label={messages[active].languageLabel}
      className="flex rounded-full bg-teal-950/10 p-1"
    >
      {languages.map((language) => (
        <button
          key={language}
          type="button"
          lang={language}
          aria-pressed={language === active}
          onClick={() => setLanguage(language)}
          className="min-h-11 flex-1 cursor-pointer rounded-full px-4 text-base font-semibold whitespace-nowrap text-teal-950 transition-colors hover:bg-white/60 aria-pressed:bg-teal-900 aria-pressed:text-white"
        >
          {languageNames[language]}
        </button>
      ))}
    </div>
  );
}
