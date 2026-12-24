import type { FamilyView, Relation, Sharing } from "@/types/family";

/** Carries the short error code from the API, so the screen can pick the right sentence. */
export class FamilyApiError extends Error {}

async function request<T>(path: string, method = "GET", body?: object): Promise<T> {
  const response = await fetch(`/api/family${path}`, {
    method,
    cache: "no-store",
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new FamilyApiError(data.error ?? "failed");
  return data;
}

// For the son or daughter.
export const getFamily = () => request<FamilyView>("");
export const sendSignInLink = (email: string) => request("/sign-in", "POST", { email });
export const signOut = () => request("/sign-out", "POST");
export const deleteAccount = () => request("/account", "DELETE");
export const createInvite = (relation: Relation) =>
  request<{ secret: string }>("/invites", "POST", { relation });
export const removeLink = (id: string) => request(`/links/${id}`, "DELETE");

// For the parent.
export const getInviteSender = (secret: string) =>
  request<{ email: string }>("/invite", "POST", { secret });
export const acceptInvite = (secret: string) => request("/join", "POST", { secret });
export const getSharing = () => request<Sharing[]>("/sharing");
export const stopSharing = (linkId: string) => request("/sharing", "DELETE", { linkId });
