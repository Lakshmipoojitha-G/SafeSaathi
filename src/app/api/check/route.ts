import { checkWithAi } from "@/lib/checker/checkWithAi";
import { recordAlert } from "@/lib/family/recordAlert";
import { MAX_MESSAGE_LENGTH } from "@/types/check";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const text =
    typeof body === "object" && body !== null && "text" in body
      ? body.text
      : undefined;

  if (typeof text !== "string" || text.trim() === "") {
    return Response.json({ error: "text_required" }, { status: 400 });
  }
  if (text.length > MAX_MESSAGE_LENGTH) {
    return Response.json({ error: "text_too_long" }, { status: 413 });
  }

  const result = await checkWithAi(text);
  // Trying one of our examples shouldn't worry the family.
  const isSample = "isSample" in (body as object) && (body as { isSample: unknown }).isSample === true;
  return Response.json(isSample ? result : await recordAlert(result));
}
