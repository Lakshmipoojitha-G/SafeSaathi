import { checkMessage } from "@/lib/checker/checkMessage";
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

  return Response.json(await checkMessage(text));
}
