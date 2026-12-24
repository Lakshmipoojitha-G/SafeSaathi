"use client";

import { useSyncExternalStore } from "react";
import { defaultLanguage, languages, type Language } from "./index";

const STORAGE_KEY = "safesaathi-language";
const listeners = new Set<() => void>();
let current: Language | null = null;

function readSaved(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return languages.find((language) => language === saved) ?? defaultLanguage;
  } catch {
    // Some private browsing modes block storage.
    return defaultLanguage;
  }
}

function getLanguage() {
  current ??= readSaved();
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setLanguage(language: Language) {
  current = language;
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // The choice still applies until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

/** The chosen language, remembered on this device. */
export function useLanguage() {
  return useSyncExternalStore(subscribe, getLanguage, () => defaultLanguage);
}
