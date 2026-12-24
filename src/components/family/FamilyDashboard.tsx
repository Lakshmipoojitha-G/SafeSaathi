"use client";

import { OctagonX, TriangleAlert } from "lucide-react";
import { cardStyle, sectionTitle } from "@/components/ui/styles";
import type { Language } from "@/i18n";
import type { Messages } from "@/i18n/types";
import { removeLink } from "@/services/familyApi";
import type { FamilyAlert, FamilyLink, FamilyView } from "@/types/family";
import { ConfirmButton } from "./ConfirmButton";
import { InviteMaker } from "./InviteMaker";
import { SetupSteps } from "./SetupSteps";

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
  const parents = view.links.filter(({ status }) => status === "active" || status === "stopped");
  const invites = view.links.filter(({ status }) => status === "waiting" || status === "expired");
  const hasActive = parents.some(({ status }) => status === "active");

  const heading = (link: FamilyLink) => (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className={sectionTitle}>{f.relations[link.relation]}</h2>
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
    </div>
  );

  return (
    <>
      {parents.map((link) => (
        <section key={link.id} className={`${cardStyle} space-y-3`}>
          {heading(link)}
          {link.status === "active" && (
            <AlertList
              alerts={view.alerts.filter(({ linkId }) => linkId === link.id)}
              t={t}
              language={language}
            />
          )}
        </section>
      ))}
      {hasActive && <p className="px-2 text-base text-slate-700">{f.limits}</p>}

      {hasActive ? (
        <section className={cardStyle}>
          <h2 className={`${sectionTitle} mb-3`}>{f.addParent}</h2>
          <InviteMaker t={t} onCreated={onChange} />
        </section>
      ) : (
        <SetupSteps t={t} isInvited={invites.some(({ status }) => status === "waiting")}>
          <InviteMaker t={t} onCreated={onChange} />
        </SetupSteps>
      )}

      {invites.map((link) => (
        <section key={link.id} className={cardStyle}>
          {heading(link)}
        </section>
      ))}
    </>
  );
}

type AlertListProps = { alerts: FamilyAlert[]; t: Messages; language: Language };

function AlertList({ alerts, t, language }: AlertListProps) {
  if (alerts.length === 0) return <p>{t.family.noAlerts}</p>;
  const time = new Intl.DateTimeFormat(`${language}-IN`, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <ul className="space-y-2">
      {alerts.map((alert) => {
        const isScam = alert.verdict === "scam";
        const Icon = isScam ? OctagonX : TriangleAlert;
        return (
          <li
            key={alert.id}
            className={`flex items-start gap-3 rounded-2xl px-4 py-3 ${
              isScam ? "bg-red-50" : "bg-amber-50"
            }`}
          >
            <Icon
              aria-hidden
              className={`mt-1 size-6 shrink-0 ${isScam ? "text-red-700" : "text-amber-700"}`}
            />
            <div>
              <p className="font-bold">{scamName(alert, t)}</p>
              <p>{t.verdicts[alert.verdict]}</p>
              <time dateTime={alert.createdAt} className="text-base text-slate-700">
                {time.format(new Date(alert.createdAt))}
              </time>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const scamName = (alert: FamilyAlert, t: Messages) =>
  alert.scamType ? t.scamTypes[alert.scamType] : t.family.otherScam;
