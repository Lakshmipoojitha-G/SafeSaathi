"use client";

import { OctagonX, TriangleAlert } from "lucide-react";
import { cardStyle } from "@/components/ui/styles";
import type { Language } from "@/i18n";
import type { Messages } from "@/i18n/types";
import { removeLink } from "@/services/familyApi";
import type { FamilyLink, FamilyView } from "@/types/family";
import { ConfirmButton } from "./ConfirmButton";
import { InviteMaker } from "./InviteMaker";

const statusStyles: Record<FamilyLink["status"], string> = {
  active: "text-teal-800",
  waiting: "text-slate-700",
  expired: "text-amber-900",
  stopped: "text-red-800",
};

type Props = {
  view: Extract<FamilyView, { signedIn: true }>;
  t: Messages;
  language: Language;
  onChange: () => Promise<void>;
};

export function FamilyDashboard({ view, t, language, onChange }: Props) {
  const f = t.family;
  const time = new Intl.DateTimeFormat(`${language}-IN`, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const nameOf = (linkId: string) => {
    const link = view.links.find(({ id }) => id === linkId);
    return link ? f.relations[link.relation] : "";
  };

  return (
    <>
      <section className={`${cardStyle} space-y-3`}>
        <h2 className="font-display text-2xl font-bold">{f.alerts}</h2>
        {view.alerts.length === 0 && <p>{f.noAlerts}</p>}
        <ul className="space-y-2">
          {view.alerts.map((alert) => {
            const isScam = alert.verdict === "scam";
            const Icon = isScam ? OctagonX : TriangleAlert;
            return (
              <li
                key={alert.id}
                className={`flex items-start gap-3 rounded-2xl border-2 px-4 py-3 ${
                  isScam ? "border-red-700" : "border-amber-400"
                }`}
              >
                <Icon
                  aria-hidden
                  className={`mt-1 size-6 shrink-0 ${isScam ? "text-red-700" : "text-amber-700"}`}
                />
                <div>
                  <p className="font-bold">
                    {nameOf(alert.linkId)}: {t.verdicts[alert.verdict]}
                  </p>
                  <p>{alert.scamType ? t.scamTypes[alert.scamType] : f.otherScam}</p>
                  <time dateTime={alert.createdAt} className="text-base text-slate-700">
                    {time.format(new Date(alert.createdAt))}
                  </time>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="text-base text-slate-700">{f.limits}</p>
      </section>

      <section className={`${cardStyle} space-y-4`}>
        <h2 className="font-display text-2xl font-bold">{f.parents}</h2>
        {view.links.length === 0 && <p>{f.noParents}</p>}
        <ul className="divide-y divide-teal-950/10">
          {view.links.map((link) => (
            <li
              key={link.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0"
            >
              <div>
                <p className="font-bold">{f.relations[link.relation]}</p>
                <p className={`text-base font-semibold ${statusStyles[link.status]}`}>
                  {f.statuses[link.status]}
                </p>
              </div>
              <ConfirmButton
                t={t}
                label={f.remove}
                question={f.removeNote}
                onConfirm={async () => {
                  await removeLink(link.id);
                  await onChange();
                }}
              />
            </li>
          ))}
        </ul>
        <InviteMaker t={t} onCreated={onChange} />
      </section>
    </>
  );
}
