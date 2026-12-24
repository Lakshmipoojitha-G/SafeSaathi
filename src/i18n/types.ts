import type { ActionId, ReasonId, ScamType, Verdict } from "@/types/check";

export type SampleId = "police" | "parcel" | "family";

/** Every language must supply all of these; TypeScript reports any that are missing. */
export type Messages = {
  headline: string;
  intro: string;
  steps: [string, string, string];
  languageLabel: string;
  notice: string;
  greeting: string;
  trySample: string;
  inputLabel: string;
  inputPlaceholder: string;
  send: string;
  checking: string;
  notChecked: string;
  error: string;
  helpline: string;
  whatToDo: string;
  why: string;
  aiNote: string;
  aiUnavailable: string;
  privacy: string;
  screenshot: {
    add: string;
    alt: string;
    reading: string;
    privacy: string;
    ready: string;
    unclear: string;
    noText: string;
    error: string;
    remove: string;
  };
  verdicts: Record<Verdict, string>;
  scamTypes: Record<ScamType, string>;
  reasons: Record<ReasonId, string>;
  actions: Record<ActionId, string>;
  samples: Record<SampleId, { label: string; text: string }>;
};
