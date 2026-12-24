import type { ActionId, ReasonId, Verdict } from "@/types/check";

export type SampleId = "police" | "parcel" | "family";

/** Every language must supply all of these; TypeScript reports any that are missing. */
export type Messages = {
  headline: string;
  intro: string;
  steps: [string, string, string];
  languageLabel: string;
  demoNotice: string;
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
  sampleTag: string;
  verdicts: Record<Verdict, string>;
  reasons: Record<ReasonId, string>;
  actions: Record<ActionId, string>;
  samples: Record<SampleId, { label: string; text: string }>;
};
