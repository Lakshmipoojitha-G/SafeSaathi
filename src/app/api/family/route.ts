import { respond } from "@/lib/family/respond";
import { userClient } from "@/lib/supabase/server";
import type { FamilyLink, FamilyView } from "@/types/family";

const MAX_ALERTS = 50;

/** Everything the son's or daughter's page shows. The database returns only their own rows. */
export const GET = () =>
  respond(async () => {
    const supabase = await userClient();
    const { data: session, error } = await supabase.auth.getClaims();
    // Supabase being unreachable is not the same as being signed out.
    if (error && (!error.status || error.status >= 500)) throw error;
    if (!session) return Response.json({ signedIn: false } satisfies FamilyView);

    const [links, alerts] = await Promise.all([
      supabase
        .from("family_links")
        .select("id, relation, invite_expires_at, agreed_at, ended_at")
        .order("created_at"),
      supabase
        .from("alerts")
        .select("id, link_id, verdict, scam_type, created_at")
        .order("created_at", { ascending: false })
        .limit(MAX_ALERTS),
    ]);
    if (links.error) throw links.error;
    if (alerts.error) throw alerts.error;

    const statusOf = (link: (typeof links.data)[number]): FamilyLink["status"] => {
      if (link.ended_at) return "stopped";
      if (link.agreed_at) return "active";
      return new Date(link.invite_expires_at) > new Date() ? "waiting" : "expired";
    };

    return Response.json({
      signedIn: true,
      email: session.claims.email ?? "",
      links: links.data.map((link) => ({
        id: link.id,
        relation: link.relation,
        status: statusOf(link),
      })),
      alerts: alerts.data.map((alert) => ({
        id: alert.id,
        linkId: alert.link_id,
        verdict: alert.verdict,
        scamType: alert.scam_type,
        createdAt: alert.created_at,
      })),
    } satisfies FamilyView);
  });
