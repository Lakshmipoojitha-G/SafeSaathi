"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Users } from "lucide-react";
import type { Language } from "@/i18n";
import type { Messages } from "@/i18n/types";
import { getSharing } from "@/services/familyApi";
import { LanguageSwitch } from "./LanguageSwitch";

type Props = { t: Messages; language: Language };

export function AppHeader({ t, language }: Props) {
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    // Lets screen readers pronounce the page in the right language.
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    // A parent should always be able to see that alerts are on.
    getSharing().then(
      (people) => setIsSharing(people.length > 0),
      () => {}, // The family page shows its own error.
    );
  }, []);

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 lg:px-0 lg:py-5">
      <Link href="/" className="flex items-center gap-2 rounded-lg text-teal-950">
        <ShieldCheck aria-hidden className="size-8 text-teal-800" />
        <span className="font-display text-2xl font-bold">SafeSaathi</span>
      </Link>
      <Link
        href="/family"
        className="flex min-h-11 items-center gap-2 text-base font-bold text-teal-900 underline underline-offset-4 sm:ml-auto"
      >
        <Users aria-hidden className="size-5 shrink-0" />
        {isSharing ? t.family.alertsOn : t.family.title}
      </Link>
      <div className="w-full sm:w-auto">
        <LanguageSwitch />
      </div>
    </header>
  );
}
