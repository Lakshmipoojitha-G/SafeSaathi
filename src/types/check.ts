/** There is deliberately no "safe" verdict: we can only say we found no scam signs. */
export type Verdict = "scam" | "suspicious" | "no_signs";

/**
 * The checker returns ids, not sentences. The screen looks up the wording in
 * the chosen language, so changing language also changes earlier replies.
 */
export type ReasonId =
  | "digital_arrest_not_real"
  | "police_never_ask_money"
  | "pressure_and_fear"
  | "unknown_link"
  | "sender_unclear"
  | "nothing_risky_asked";

export type ActionId =
  | "hang_up"
  | "do_not_pay_or_share"
  | "call_family_now"
  | "do_not_open_link"
  | "check_order_with_family"
  | "never_share_otp"
  | "call_family_if_unsure";

export type CheckResult =
  | {
      kind: "verdict";
      verdict: Verdict;
      reasons: ReasonId[];
      actions: ActionId[];
      isSample: boolean;
    }
  /** The message was received, but nothing was able to check it. */
  | { kind: "not_checked" };

export const MAX_MESSAGE_LENGTH = 4000;
