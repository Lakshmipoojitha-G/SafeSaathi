import { isSecret } from "@/lib/family/device";
import { fail, readJson, respond } from "@/lib/family/respond";
import { visitorClient } from "@/lib/supabase/server";

/** Tells the parent who sent the invite, before they agree to anything. */
export const POST = (request: Request) =>
  respond(async () => {
    const { secret } = await readJson(request);
    if (!isSecret(secret)) return fail("bad_invite", 404);
    const { data, error } = await visitorClient().rpc("invite_sender", { p_invite: secret });
    if (error) throw error;
    return data ? Response.json({ email: data }) : fail("bad_invite", 404);
  });
