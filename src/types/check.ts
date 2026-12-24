/** There is deliberately no "safe" verdict: we can only say we found no scam signs. */
export type Verdict = "scam" | "suspicious" | "no_signs";

export type CheckResult =
  | {
      kind: "verdict";
      verdict: Verdict;
      reasons: string[];
      actions: string[];
      isSample: boolean;
    }
  /** The message was received, but nothing was able to check it. */
  | { kind: "not_checked"; message: string };

export const MAX_MESSAGE_LENGTH = 4000;
