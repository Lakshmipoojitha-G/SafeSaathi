import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/** Null until the two values are in .env.local. Checking messages works without them. */
function settings() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

export const isFamilyConfigured = () => settings() !== null;

function requireSettings() {
  const found = settings();
  if (!found) throw new Error("Supabase is not set up");
  return found;
}

/** Acts as the signed-in son or daughter. Use only in route handlers, which can set cookies. */
export async function userClient() {
  const { url, key } = requireSettings();
  const store = await cookies();
  return createServerClient(url, key, {
    // Only our server needs the session, so page scripts can't read it.
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (changes) =>
        changes.forEach(({ name, value, options }) => store.set(name, value, options)),
    },
  });
}

/** Acts for a parent, who has no account. */
export function visitorClient() {
  const { url, key } = requireSettings();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
