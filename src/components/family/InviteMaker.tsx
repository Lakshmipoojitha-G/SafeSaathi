"use client";

import { useState } from "react";
import { Copy, MessageCircle, UserPlus } from "lucide-react";
import { Problem } from "@/components/ui/Problem";
import { mainButton, plainButton } from "@/components/ui/styles";
import type { Messages } from "@/i18n/types";
import { createInvite, FamilyApiError } from "@/services/familyApi";
import { relations, type Relation } from "@/types/family";

type Props = { t: Messages; onCreated: () => void };

export function InviteMaker({ t, onCreated }: Props) {
  const f = t.family;
  const [invite, setInvite] = useState<{ relation: Relation; url: string } | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copy, setCopy] = useState<"copied" | "failed" | null>(null);

  async function create(relation: Relation) {
    setIsBusy(true);
    setError(null);
    setCopy(null);
    try {
      const { secret } = await createInvite(relation);
      // Browsers never send the part after # to a server, so the secret stays out of logs.
      setInvite({ relation, url: `${location.origin}/join#${secret}` });
      onCreated();
    } catch (problem) {
      setInvite(null);
      setError(problem instanceof FamilyApiError ? problem.message : "failed");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="font-bold">{f.addParent}</p>
      <div className="flex flex-wrap gap-2">
        {relations.map((relation) => (
          <button
            key={relation}
            type="button"
            disabled={isBusy}
            onClick={() => void create(relation)}
            className={plainButton}
          >
            <UserPlus aria-hidden className="size-5 shrink-0" />
            {f.relations[relation]}
          </button>
        ))}
      </div>
      {error && (
        <Problem>{error === "too_many_links" ? f.tooManyLinks : f.actionError}</Problem>
      )}
      {invite && (
        <div className="message-in space-y-3 rounded-2xl bg-teal-50 p-4">
          <p className="font-bold">{f.relations[invite.relation]}</p>
          <p>{f.inviteReady}</p>
          <p className="rounded-xl bg-white px-3 py-2 text-base wrap-anywhere select-all">
            {invite.url}
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${f.inviteText}\n${invite.url}`)}`}
              target="_blank"
              rel="noreferrer"
              className={mainButton}
            >
              <MessageCircle aria-hidden className="size-5 shrink-0" />
              {f.sendWhatsApp}
            </a>
            <button
              type="button"
              className={plainButton}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(invite.url);
                  setCopy("copied");
                } catch {
                  setCopy("failed");
                }
              }}
            >
              <Copy aria-hidden className="size-5 shrink-0" />
              {copy === "copied" ? f.copied : f.copyLink}
            </button>
          </div>
          {copy === "failed" && <Problem>{f.copyFailed}</Problem>}
        </div>
      )}
    </div>
  );
}
