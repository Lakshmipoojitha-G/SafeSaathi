import "server-only";
import { isFamilyConfigured, visitorClient } from "@/lib/supabase/server";
import type { CheckResult } from "@/types/check";
import { readDevice } from "./device";

/**
 * Tells the family about a risky message. Only the result and scam type are sent.
 * A problem here must never stop the parent from seeing their answer.
 */
export async function recordAlert(result: CheckResult): Promise<CheckResult> {
  if (result.kind !== "verdict" || result.verdict === "no_signs") return result;
  const device = await readDevice();
  if (!device || !isFamilyConfigured()) return result;

  try {
    const { data, error } = await visitorClient()
      .rpc("record_alert", {
        p_device: device,
        p_verdict: result.verdict,
        p_scam_type: result.scamType,
      })
      .abortSignal(AbortSignal.timeout(5000));
    if (error) throw error;
    return data > 0 ? { ...result, familyAlert: "sent" } : result;
  } catch {
    console.error("Family alert was not saved");
    return { ...result, familyAlert: "failed" };
  }
}
