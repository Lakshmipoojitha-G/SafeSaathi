import "server-only";
import { cookies } from "next/headers";

const NAME = "safesaathi-device";
const MAX_AGE = 60 * 60 * 24 * 400; // The longest a browser allows.

/** The secret that proves this is the device where the parent agreed. */
export async function readDevice(): Promise<string | null> {
  const value = (await cookies()).get(NAME)?.value;
  return isSecret(value) ? value : null;
}

export async function saveDevice(secret: string) {
  (await cookies()).set(NAME, secret, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export function isSecret(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)
  );
}
