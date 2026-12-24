import "server-only";
import { isFamilyConfigured } from "@/lib/supabase/server";

export const fail = (error: string, status: number) =>
  Response.json({ error }, { status });

/** Runs a family request and turns every problem into a short error code. */
export async function respond(work: () => Promise<Response>): Promise<Response> {
  if (!isFamilyConfigured()) return fail("not_configured", 503);
  try {
    return await work();
  } catch (error) {
    // Only the code is logged: the full error could hold an email address.
    const code = error && typeof error === "object" && "code" in error ? error.code : "unknown";
    console.error("Family request failed:", code);
    return fail("failed", 502);
  }
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
}
