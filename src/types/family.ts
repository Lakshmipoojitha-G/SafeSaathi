import type { ScamType } from "./check";

export const relations = ["mother", "father", "other"] as const;
export type Relation = (typeof relations)[number];

export type FamilyLink = {
  id: string;
  relation: Relation;
  /** "waiting" until the parent agrees; "stopped" when the parent ended it. */
  status: "waiting" | "expired" | "active" | "stopped";
};

export type FamilyAlert = {
  id: string;
  linkId: string;
  verdict: "scam" | "suspicious";
  scamType: ScamType | null;
  createdAt: string;
};

/** What a son or daughter sees. */
export type FamilyView =
  | { signedIn: false }
  | { signedIn: true; email: string; links: FamilyLink[]; alerts: FamilyAlert[] };

/** Someone who gets alerts from this parent's device. */
export type Sharing = { linkId: string; email: string };
