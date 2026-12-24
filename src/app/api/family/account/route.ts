import { fail, respond } from "@/lib/family/respond";
import { userClient } from "@/lib/supabase/server";

/** Deletes the signed-in person's account, links and alerts for good. */
export const DELETE = () =>
  respond(async () => {
    const supabase = await userClient();
    const { error } = await supabase.rpc("delete_account");
    if (error?.code === "42501") return fail("signed_out", 401);
    if (error) throw error;
    // The account is gone, so this only clears the cookies on this device.
    await supabase.auth.signOut({ scope: "local" });
    return Response.json({ ok: true });
  });
