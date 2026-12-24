import { messages } from "@/i18n";
import type { SampleId } from "@/i18n/types";
import type { CheckResult } from "@/types/check";

/**
 * PLACEHOLDER: only the example messages get a verdict.
 * Anything else is reported as not checked, so nobody mistakes demo output
 * for real advice. Step 2 replaces this with the scam rules.
 */
const sampleResults: Record<SampleId, CheckResult> = {
  police: {
    kind: "verdict",
    verdict: "scam",
    isSample: true,
    reasons: [
      "digital_arrest_not_real",
      "police_never_ask_money",
      "pressure_and_fear",
    ],
    actions: ["hang_up", "do_not_pay_or_share", "call_family_now"],
  },
  parcel: {
    kind: "verdict",
    verdict: "suspicious",
    isSample: true,
    reasons: ["unknown_link", "sender_unclear"],
    actions: ["do_not_open_link", "check_order_with_family"],
  },
  family: {
    kind: "verdict",
    verdict: "no_signs",
    isSample: true,
    reasons: ["nothing_risky_asked"],
    actions: ["never_share_otp", "call_family_if_unsure"],
  },
};

const resultsByText = new Map(
  Object.values(messages).flatMap(({ samples }) =>
    (Object.keys(samples) as SampleId[]).map(
      (id) => [samples[id].text, sampleResults[id]] as const,
    ),
  ),
);

export async function checkMessage(text: string): Promise<CheckResult> {
  return resultsByText.get(text.trim()) ?? { kind: "not_checked" };
}
