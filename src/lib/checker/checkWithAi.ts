import { askGemini, type AiOpinion } from "@/lib/ai/askGemini";
import type { CheckResult } from "@/types/check";
import { checkMessage } from "./checkMessage";

const MIN_WORDS_FOR_AI = 3;

export async function checkWithAi(text: string): Promise<CheckResult> {
  const ruleResult = checkMessage(text);
  // Don't spend the free quota on "hi".
  if (text.trim().split(/\s+/).length < MIN_WORDS_FOR_AI) return ruleResult;

  const opinion = await askGemini(text);
  if (opinion) return combine(ruleResult, opinion);
  // The rules miss many new scams, so "no signs" without AI must say so.
  return ruleResult.kind === "verdict" && ruleResult.verdict === "no_signs"
    ? { ...ruleResult, aiUnavailable: true }
    : ruleResult;
}

/**
 * AI may raise a warning by one level, never lower it. If it sees no risk we
 * ignore it, because a scam message can try to talk the AI into saying so.
 */
export function combine(ruleResult: CheckResult, ai: AiOpinion): CheckResult {
  if (ai.risk === "none") return ruleResult;
  const explanation = ai.explanation ?? undefined;

  if (ruleResult.kind === "not_checked" || ruleResult.verdict === "no_signs") {
    return {
      kind: "verdict",
      verdict: "suspicious",
      scamType: null,
      reasons: ["ai_noticed"],
      actions: ["do_not_reply", "do_not_pay_or_share", "call_family_if_unsure"],
      explanation,
    };
  }
  return {
    ...ruleResult,
    verdict: ai.risk === "scam" ? "scam" : ruleResult.verdict,
    explanation,
  };
}
