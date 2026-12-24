import { respond } from "@/lib/family/respond";
import { userClient } from "@/lib/supabase/server";

export const POST = () =>
  respond(async () => {
    const supabase = await userClient();
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) throw error;
    return Response.json({ ok: true });
  });
