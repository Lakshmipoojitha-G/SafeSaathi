import type { Language } from "@/i18n";

/** There is deliberately no "safe" verdict: we can only say we found no scam signs. */
export type Verdict = "scam" | "suspicious" | "no_signs";

export type ScamType =
  | "digital_arrest"
  | "bank_kyc"
  | "upi"
  | "courier"
  | "electricity"
  | "lottery"
  | "job_loan"
  | "family_emergency";

/**
 * The checker returns ids, not sentences. The screen looks up the wording in
 * the chosen language, so changing language also changes earlier replies.
 */
export type ReasonId =
  | "digital_arrest_not_real"
  | "police_never_ask_money"
  | "police_claim"
  | "asks_secret"
  | "receive_needs_no_pin"
  | "installs_app"
  | "account_threat"
  | "power_cut_threat"
  | "fee_first"
  | "too_good"
  | "new_number"
  | "emergency_story"
  | "parcel_problem"
  | "mistaken_payment"
  | "payment_request"
  | "unknown_link"
  | "personal_number"
  | "asks_money"
  | "pressure_and_fear"
  | "ai_noticed"
  | "no_known_signs";

export type ActionId =
  | "hang_up"
  | "do_not_pay_or_share"
  | "call_family_now"
  | "do_not_open_link"
  | "do_not_install"
  | "decline_request"
  | "check_balance"
  | "contact_bank"
  | "check_bill_officially"
  | "check_order_with_family"
  | "call_known_number"
  | "do_not_reply"
  | "never_share_otp"
  | "call_family_if_unsure";

/** AI text comes in every language, so switching language needs no new request. */
export type LocalizedText = Record<Language, string>;

export type CheckResult =
  | {
      kind: "verdict";
      verdict: Verdict;
      /** Null when the message is risky but fits no single known scam. */
      scamType: ScamType | null;
      reasons: ReasonId[];
      actions: ActionId[];
      /** Written by AI; missing when AI was unavailable or not needed. */
      explanation?: LocalizedText;
      /** Set when only the rules looked at a message they found nothing wrong with. */
      aiUnavailable?: true;
      /** Set only when this device shares alerts with family. */
      familyAlert?: "sent" | "failed";
    }
  /** Too short, or in a script the rules can't read. */
  | { kind: "not_checked" };

export const MAX_MESSAGE_LENGTH = 4000;
