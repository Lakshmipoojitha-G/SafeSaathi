import type { ActionId, ReasonId, ScamType, Verdict } from "@/types/check";
import type { Signal, Signals } from "./signals";

type Risk = Exclude<Verdict, "no_signs">;

type Rule = {
  scamType: ScamType | null;
  judge: (s: Signals) => Risk | null;
  actions: ActionId[];
};

const hasAny = (s: Signals, ...signals: Signal[]) => signals.some(s.has);

/** "Scam" needs a combination honest senders don't use; weaker mixes are "suspicious". */
export const rules: Rule[] = [
  {
    scamType: "digital_arrest",
    judge: (s) => {
      if (s.has("digital_arrest")) {
        return hasAny(s, "authority", "legal_threat", "money_request", "urgency") ? "scam" : "suspicious";
      }
      if (!s.has("authority")) return null;
      if (s.has("legal_threat")) {
        return hasAny(s, "money_request", "secret_request", "secrecy", "video_call", "remote_app") ? "scam" : "suspicious";
      }
      if (hasAny(s, "claims_to_be", "video_call", "money_request", "secret_request")) return "suspicious";
      // Someone frightened may only manage to type "police call".
      return s.has("call_mentioned") && s.wordCount <= 8 ? "suspicious" : null;
    },
    actions: ["hang_up", "do_not_pay_or_share", "call_family_now"],
  },
  {
    scamType: "upi",
    judge: (s) =>
      s.has("receive_with_pin")
        ? "scam"
        : hasAny(s, "payment_request", "mistaken_payment") ? "suspicious" : null,
    actions: ["decline_request", "check_balance", "do_not_pay_or_share", "call_family_now"],
  },
  {
    scamType: "bank_kyc",
    judge: (s) => {
      if (!hasAny(s, "kyc", "account_block")) return null;
      if (hasAny(s, "secret_request", "remote_app")) return "scam";
      if (s.has("account_block") && hasAny(s, "unknown_link", "personal_number")) return "scam";
      // Banks do send plain "visit your branch for KYC" notices.
      return hasAny(s, "account_block", "unknown_link", "personal_number", "urgency") ? "suspicious" : null;
    },
    actions: ["do_not_open_link", "do_not_pay_or_share", "contact_bank"],
  },
  {
    scamType: "electricity",
    judge: (s) => {
      if (!s.has("power_cut")) return null;
      return hasAny(s, "personal_number", "unknown_link", "remote_app") ? "scam" : "suspicious";
    },
    actions: ["do_not_reply", "do_not_pay_or_share", "check_bill_officially"],
  },
  {
    scamType: "courier",
    judge: (s) => {
      if (!s.has("parcel")) return null;
      if (s.has("legal_threat") && hasAny(s, "authority", "money_request", "personal_number")) return "scam";
      if (s.has("parcel_problem") && s.has("unknown_link") && hasAny(s, "fee", "money_request")) return "scam";
      if (s.has("legal_threat")) return "suspicious";
      return s.has("parcel_problem") && hasAny(s, "unknown_link", "fee", "money_request", "personal_number")
        ? "suspicious"
        : null;
    },
    actions: ["do_not_open_link", "do_not_pay_or_share", "check_order_with_family"],
  },
  {
    scamType: "lottery",
    judge: (s) => {
      if (!s.has("prize")) return null;
      return hasAny(s, "fee", "money_request", "secret_request", "unknown_link", "personal_number") ? "scam" : "suspicious";
    },
    actions: ["do_not_reply", "do_not_open_link", "do_not_pay_or_share"],
  },
  {
    scamType: "job_loan",
    judge: (s) => {
      if (!hasAny(s, "easy_money", "loan_offer")) return null;
      if (hasAny(s, "fee", "money_request")) return "scam";
      return s.has("easy_money") || hasAny(s, "unknown_link", "personal_number") ? "suspicious" : null;
    },
    actions: ["do_not_reply", "do_not_open_link", "do_not_pay_or_share"],
  },
  {
    // Never "scam": it could really be family. Calling the old number settles it.
    scamType: "family_emergency",
    judge: (s) =>
      s.has("money_request") && hasAny(s, "new_number", "emergency") ? "suspicious" : null,
    actions: ["call_known_number", "do_not_pay_or_share", "call_family_if_unsure"],
  },
  {
    scamType: null,
    judge: (s) => {
      // Delivery staff do ask for a delivery OTP, so that alone isn't proof.
      if (s.has("secret_request")) return s.has("parcel") ? "suspicious" : "scam";
      return hasAny(s, "remote_app", "unknown_link", "money_request", "fee") ? "suspicious" : null;
    },
    actions: ["do_not_open_link", "do_not_pay_or_share", "call_family_if_unsure"],
  },
];

/** Most convincing reasons first; only the first few are shown. */
export const reasonOrder: { id: ReasonId; when: (s: Signals) => boolean }[] = [
  { id: "digital_arrest_not_real", when: (s) => s.has("digital_arrest") },
  { id: "receive_needs_no_pin", when: (s) => s.has("receive_with_pin") },
  { id: "asks_secret", when: (s) => s.has("secret_request") },
  { id: "police_never_ask_money", when: (s) => s.has("authority") && s.has("money_request") },
  { id: "police_claim", when: (s) => s.has("authority") && !s.has("money_request") },
  { id: "installs_app", when: (s) => s.has("remote_app") },
  { id: "account_threat", when: (s) => s.has("account_block") },
  { id: "power_cut_threat", when: (s) => s.has("power_cut") },
  { id: "too_good", when: (s) => hasAny(s, "prize", "easy_money", "loan_offer") },
  { id: "fee_first", when: (s) => s.has("fee") },
  { id: "new_number", when: (s) => s.has("new_number") },
  { id: "emergency_story", when: (s) => s.has("emergency") && s.has("money_request") },
  { id: "mistaken_payment", when: (s) => s.has("mistaken_payment") },
  { id: "payment_request", when: (s) => s.has("payment_request") },
  { id: "parcel_problem", when: (s) => s.has("parcel_problem") },
  { id: "unknown_link", when: (s) => s.has("unknown_link") },
  { id: "personal_number", when: (s) => s.has("personal_number") },
  { id: "asks_money", when: (s) => s.has("money_request") && !s.has("authority") },
  { id: "pressure_and_fear", when: (s) => hasAny(s, "urgency", "legal_threat", "secrecy") },
];
