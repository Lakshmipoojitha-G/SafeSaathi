import type { CheckResult } from "@/types/check";

/** The only place the screen talks to the backend. */
export async function requestCheck(text: string): Promise<CheckResult> {
  const response = await fetch("/api/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) throw new Error(`Check failed: ${response.status}`);
  return response.json();
}
