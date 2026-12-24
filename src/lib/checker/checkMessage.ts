import type { ActionId, CheckResult } from "@/types/check";
import { reasonOrder, rules } from "./rules";
import { findSignals, type Signals } from "./signals";

const MAX_REASONS = 3;
const MIN_WORDS = 3;

/** Finds the signs in a message, then lets the strongest matching rule decide. */
export function checkMessage(text: string): CheckResult {
  const signals = findSignals(text);

  const matches = rules.flatMap((rule) => {
    const verdict = rule.judge(signals);
    return verdict ? [{ rule, verdict }] : [];
  });
  const strongest = matches.find((match) => match.verdict === "scam") ?? matches[0];

  if (!strongest) {
    if (!canRead(text, signals)) return { kind: "not_checked" };
    return {
      kind: "verdict",
      verdict: "no_signs",
      scamType: null,
      reasons: ["no_known_signs"],
      actions: ["never_share_otp", "call_family_if_unsure"],
    };
  }

  const { rule } = strongest;
  const verdict = isOnlyAdvice(signals) ? "suspicious" : strongest.verdict;
  const reasons = reasonOrder
    .filter((reason) => reason.when(signals))
    .map((reason) => reason.id)
    .slice(0, MAX_REASONS);

  return {
    kind: "verdict",
    verdict,
    scamType: rule.scamType,
    // "Claims to be police" and similar always give at least one reason.
    reasons: reasons.length > 0 ? reasons : ["pressure_and_fear"],
    actions: chooseActions(rule.actions, signals),
  };
}

/** Scam-awareness posts describe scams without asking for anything. */
function isOnlyAdvice(s: Signals) {
  return (
    s.has("safety_advice") &&
    !s.has("unknown_link") &&
    !s.has("secret_request") &&
    !s.has("money_request") &&
    !s.has("personal_number") &&
    !s.has("remote_app")
  );
}

/** Only mentions links, apps and payment requests when the message has one. */
function chooseActions(actions: ActionId[], s: Signals): ActionId[] {
  const relevant = actions.filter((action) => {
    if (action === "do_not_open_link") return s.has("unknown_link");
    if (action === "check_balance") return s.has("mistaken_payment");
    if (action === "decline_request") return s.has("receive_with_pin") || s.has("payment_request");
    return true;
  });
  return s.has("remote_app") ? ["do_not_install", ...relevant] : relevant;
}

/**
 * The rules only know English, Telugu and Hindi. Saying "no scam signs" about a
 * Tamil message we couldn't read would be dangerous, so we admit it instead.
 */
function canRead(text: string, signals: Signals) {
  const letters = text.match(/\p{L}/gu) ?? [];
  const known = letters.filter((letter) =>
    /[\p{Script=Latin}\p{Script=Telugu}\p{Script=Devanagari}]/u.test(letter),
  );
  return signals.wordCount >= MIN_WORDS && known.length >= letters.length * 0.8;
}
