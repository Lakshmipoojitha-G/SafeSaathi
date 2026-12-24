"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "safesaathi-family-number";
const listeners = new Set<() => void>();
let current: string | null | undefined;

function getNumber() {
  if (current === undefined) {
    try {
      current = localStorage.getItem(STORAGE_KEY);
    } catch {
      current = null; // Some private browsing modes block storage.
    }
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Keeps digits and a leading +. Returns null when it can't be a phone number. */
export function cleanNumber(typed: string): string | null {
  const number = typed.trim().replace(/[\s().-]/g, "");
  return /^\+?[0-9]{8,15}$/.test(number) ? number : null;
}

export function saveFamilyNumber(number: string) {
  current = number;
  try {
    localStorage.setItem(STORAGE_KEY, number);
  } catch {
    // It still works until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

/** The number to call for help. It stays on this device and is never sent to us. */
export const useFamilyNumber = () => useSyncExternalStore(subscribe, getNumber, () => null);
