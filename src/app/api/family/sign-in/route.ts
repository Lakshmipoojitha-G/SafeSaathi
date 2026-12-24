import { fail, readJson, respond } from "@/lib/family/respond";
import { userClient } from "@/lib/supabase/server";

/** Emails a sign-in link. Supabase only sends people back to addresses on its allow list. */
export const POST = (request: Request) =>
  respond(async () => {
    const { email } = await readJson(request);
    if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return fail("bad_email", 400);
    }
    const origin = request.headers.get("origin") ?? new URL(request.url).origin;
    const supabase = await userClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${origin}/auth/callback` },
    });
    if (error?.status === 429) return fail("too_many_emails", 429);
    if (error?.code === "email_address_not_authorized") return fail("email_not_allowed", 403);
    if (error) throw error;
    return Response.json({ ok: true });
  });
