import { isSecret } from "@/lib/family/device";
import { fail, respond } from "@/lib/family/respond";
import { userClient } from "@/lib/supabase/server";

/** Removes a parent and their alerts. The database only lets the owner do this. */
export const DELETE = (_request: Request, { params }: RouteContext<"/api/family/links/[id]">) =>
  respond(async () => {
    const { id } = await params;
    if (!isSecret(id)) return fail("bad_id", 400);
    const supabase = await userClient();
    const { error } = await supabase.from("family_links").delete().eq("id", id);
    if (error?.code === "42501") return fail("signed_out", 401);
    if (error) throw error;
    return Response.json({ ok: true });
  });
