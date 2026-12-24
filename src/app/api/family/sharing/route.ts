import { isSecret, readDevice, saveDevice } from "@/lib/family/device";
import { fail, readJson, respond } from "@/lib/family/respond";
import { visitorClient } from "@/lib/supabase/server";
import type { Sharing } from "@/types/family";

/** Who gets alerts from this device. */
export async function GET() {
  const device = await readDevice();
  // Most visitors share with nobody, so this needs no database call.
  if (!device) return Response.json([] satisfies Sharing[]);

  return respond(async () => {
    const { data, error } = await visitorClient().rpc("sharing_with", { p_device: device });
    if (error) throw error;
    await saveDevice(device); // Starts the cookie's 400 days again.
    const people = data as { link_id: string; email: string }[];
    return Response.json(
      people.map(({ link_id, email }) => ({ linkId: link_id, email })) satisfies Sharing[],
    );
  });
}

/** The parent stops sharing with one person. */
export const DELETE = (request: Request) =>
  respond(async () => {
    const { linkId } = await readJson(request);
    const device = await readDevice();
    if (!device || !isSecret(linkId)) return fail("not_sharing", 404);
    const { data, error } = await visitorClient().rpc("stop_sharing", {
      p_device: device,
      p_link: linkId,
    });
    if (error) throw error;
    return data ? Response.json({ ok: true }) : fail("not_sharing", 404);
  });
