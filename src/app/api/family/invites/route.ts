import { fail, readJson, respond } from "@/lib/family/respond";
import { userClient } from "@/lib/supabase/server";
import { relations } from "@/types/family";

/** Makes a one-time invite. Its secret is returned once and can't be looked up later. */
export const POST = (request: Request) =>
  respond(async () => {
    const { relation } = await readJson(request);
    if (!relations.some((known) => known === relation)) return fail("bad_relation", 400);

    const supabase = await userClient();
    const { data, error } = await supabase.rpc("create_invite", { p_relation: relation });
    if (error?.code === "42501") return fail("signed_out", 401);
    if (error?.code === "P0001") return fail("too_many_links", 409);
    if (error) throw error;
    return Response.json({ secret: data });
  });
