import { samples } from "@/content/samples";
import type { CheckResult } from "@/types/check";

/**
 * STEP 1 PLACEHOLDER: only the example messages get a verdict.
 * Anything else is reported as not checked, so nobody mistakes demo output
 * for real advice. Step 2 replaces this with the scam rules.
 */
const sampleResults: Record<string, CheckResult> = {
  [samples[0].text]: {
    kind: "verdict",
    verdict: "scam",
    isSample: true,
    reasons: [
      "\"డిజిటల్ అరెస్ట్\" అనేది చట్టంలో లేదు.",
      "పోలీసులు, CBI ఫోన్‌లో డబ్బు అడగరు.",
      "భయపెట్టి, తొందరపెట్టి డబ్బు లాగాలని చూస్తున్నారు.",
    ],
    actions: [
      "కాల్ వెంటనే కట్ చేయండి.",
      "డబ్బు పంపకండి. OTP, PIN చెప్పకండి.",
      "మీ పిల్లలకు ఇప్పుడే కాల్ చేయండి.",
    ],
  },
  [samples[1].text]: {
    kind: "verdict",
    verdict: "suspicious",
    isSample: true,
    reasons: [
      "తెలియని లింక్ నొక్కమని అడుగుతున్నారు.",
      "ఏ కంపెనీ పంపిందో స్పష్టంగా లేదు.",
    ],
    actions: [
      "ఆ లింక్ నొక్కకండి.",
      "మీరు ఏదైనా ఆర్డర్ చేశారా అని మీ పిల్లలతో కలిసి చూడండి.",
    ],
  },
  [samples[2].text]: {
    kind: "verdict",
    verdict: "no_signs",
    isSample: true,
    reasons: ["ఇందులో డబ్బు, OTP లేదా లింక్ అడగలేదు."],
    actions: [
      "అయినా OTP, PIN ఎవరికీ చెప్పకండి.",
      "అనుమానం ఉంటే మీ పిల్లలకు కాల్ చేయండి.",
    ],
  },
};

export async function checkMessage(text: string): Promise<CheckResult> {
  return (
    sampleResults[text.trim()] ?? {
      kind: "not_checked",
      message:
        "ఈ మెసేజ్‌ను నేను ఇంకా తనిఖీ చేయలేను. అనుమానం ఉంటే డబ్బు పంపకండి, OTP చెప్పకండి, మీ పిల్లలకు కాల్ చేయండి.",
    }
  );
}
