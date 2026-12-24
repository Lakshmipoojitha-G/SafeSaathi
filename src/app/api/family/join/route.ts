import { isSecret, readDevice, saveDevice } from "@/lib/family/device";
import { fail, readJson, respond } from "@/lib/family/respond";
import { visitorClient } from "@/lib/supabase/server";

/** The parent pressed "I agree". */
export const POST = (request: Request) =>
  respond(async () => {
    const { secret } = await readJson(request);
    if (!isSecret(secret)) return fail("bad_invite", 404);
    const { data, error } = await visitorClient().rpc("accept_invite", {
      p_invite: secret,
      p_device: await readDevice(),
    });
    if (error) throw error;
    if (!data) return fail("bad_invite", 404);
    await saveDevice(data);
    return Response.json({ ok: true });
  });
