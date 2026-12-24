"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { Problem } from "@/components/ui/Problem";
import { cardStyle, plainButton } from "@/components/ui/styles";
import { messages } from "@/i18n";
import { useLanguage } from "@/i18n/useLanguage";
import {
  deleteAccount,
  FamilyApiError,
  getFamily,
  getSharing,
  signOut,
  stopSharing,
} from "@/services/familyApi";
import type { FamilyView, Sharing } from "@/types/family";
import { ConfirmButton } from "./ConfirmButton";
import { FamilyDashboard } from "./FamilyDashboard";
import { SignInForm } from "./SignInForm";

const REFRESH_EVERY = 30_000;

type Loaded = { view: FamilyView; sharing: Sharing[] };

/** One page for both sides: parents stop sharing here, sons and daughters see alerts. */
export function FamilyScreen({ linkFailed }: { linkFailed: boolean }) {
  const language = useLanguage();
  const t = messages[language];
  const f = t.family;
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [view, sharing] = await Promise.all([getFamily(), getSharing()]);
      setLoaded({ view, sharing });
      setError(null);
    } catch (problem) {
      setError(problem instanceof FamilyApiError ? problem.message : "failed");
    }
  }, []);

  useEffect(() => {
    // Looks for new alerts while the page is open and visible.
    const refresh = () => {
      if (document.visibilityState === "visible") void load();
    };
    refresh();
    const timer = setInterval(refresh, REFRESH_EVERY);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  const { view, sharing } = loaded ?? {};

  return (
    <PageShell t={t} language={language}>
      <Link
        href="/check"
        className="flex min-h-11 w-fit items-center gap-2 text-base font-bold text-teal-900 underline underline-offset-4"
      >
        <ArrowLeft aria-hidden className="size-5" />
        {f.backToCheck}
      </Link>
      <h1 className="font-display text-3xl font-bold text-teal-950">{f.title}</h1>

      {error === "not_configured" ? (
        <Problem>{f.notConfigured}</Problem>
      ) : (
        error && (
          <div className="space-y-2">
            <Problem>{f.loadError}</Problem>
            <button type="button" className={plainButton} onClick={() => void load()}>
              {f.tryAgain}
            </button>
          </div>
        )
      )}
      {!loaded && !error && <p role="status">{f.loading}</p>}

      {sharing && sharing.length > 0 && (
        <section className={`${cardStyle} space-y-3`}>
          <h2 className="font-display text-2xl font-bold">{f.sharingTitle}</h2>
          <p>{f.sharingWith}</p>
          <ul className="space-y-3">
            {sharing.map(({ linkId, email }) => (
              <li
                key={linkId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-teal-50 px-4 py-3"
              >
                <span className="font-bold wrap-anywhere">{email}</span>
                <ConfirmButton
                  t={t}
                  label={f.stop}
                  question={f.stopNote}
                  onConfirm={async () => {
                    await stopSharing(linkId);
                    await load();
                  }}
                />
              </li>
            ))}
          </ul>
          <p className="text-base text-slate-700">{f.whatIsShared}</p>
        </section>
      )}

      {view?.signedIn === false && <SignInForm t={t} linkFailed={linkFailed} />}
      {view?.signedIn && (
        <>
          <FamilyDashboard view={view} t={t} language={language} onChange={load} />
          <div className="flex flex-wrap items-center justify-between gap-3 text-base">
            <span className="wrap-anywhere">
              {f.signedInAs} {view.email}
            </span>
            <button
              type="button"
              className={plainButton}
              onClick={async () => {
                await signOut().catch(() => {});
                await load(); // Shows whether it worked.
              }}
            >
              {f.signOut}
            </button>
          </div>
          <section className="border-t border-teal-950/15 pt-4">
            <ConfirmButton
              t={t}
              label={f.deleteAccount}
              question={f.deleteNote}
              onConfirm={async () => {
                await deleteAccount();
                await load();
              }}
            />
          </section>
        </>
      )}
    </PageShell>
  );
}
