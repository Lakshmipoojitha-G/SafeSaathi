import { redirect } from "next/navigation";
import { isFamilyConfigured, userClient } from "@/lib/supabase/server";

/** Where the link in the sign-in email leads. It must open in the browser that asked for it. */
export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  let signedIn = false;
  if (code && isFamilyConfigured()) {
    try {
      const supabase = await userClient();
      signedIn = !(await supabase.auth.exchangeCodeForSession(code)).error;
    } catch {
      // Treated like any other link that didn't work.
    }
  }
  redirect(signedIn ? "/family" : "/family?link=failed");
}
