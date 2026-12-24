import { en } from "./en";
import { hi } from "./hi";
import { te } from "./te";
import type { Messages } from "./types";

/** To add a language: create its file, then add it to these two objects. */
export const languageNames = {
  en: "English",
  te: "తెలుగు",
  hi: "हिन्दी",
} as const;

export type Language = keyof typeof languageNames;

export const messages: Record<Language, Messages> = { en, te, hi };

export const languages = Object.keys(languageNames) as Language[];

export const defaultLanguage: Language = "en";
