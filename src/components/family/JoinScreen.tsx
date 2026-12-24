"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { CallFamily } from "@/components/ui/CallFamily";
import { PageShell } from "@/components/layout/PageShell";
import { Problem } from "@/components/ui/Problem";
import { cardStyle, mainButton, plainButton } from "@/components/ui/styles";
import { messages } from "@/i18n";
import { useLanguage } from "@/i18n/useLanguage";
import { acceptInvite, FamilyApiError, getInviteSender } from "@/services/familyApi";

type State =
  | { step: "loading" | "bad_invite" | "not_configured" | "failed" | "done" }
  | { step: "ask"; email: string };

const readSecret = () => location.hash.slice(1);

const toStep = (problem: unknown) => {
  const code = problem instanceof FamilyApiError ? problem.message : "";
  return code === "bad_invite" || code === "not_configured" ? code : "failed";
};

/** The parent sees who is asking and exactly what is shared before agreeing. */
export function JoinScreen() {
  const language = useLanguage();
  const t = messages[language];
  const [state, setState] = useState<State>({ step: "loading" });
  const [isJoining, setIsJoining] = useState(false);
  const [joinFailed, setJoinFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const { email } = await getInviteSender(readSecret());
      setState({ step: "ask", email });
    } catch (problem) {
      setState({ step: toStep(problem) });
    }
  }, []);

  useEffect(() => {
    const start = () => void load();
    start();
    // Pasting a second invite in the same tab changes only the part after #.
    window.addEventListener("hashchange", start);
    return () => window.removeEventListener("hashchange", start);
  }, [load]);

  async function agree() {
    setIsJoining(true);
    setJoinFailed(false);
    try {
      await acceptInvite(readSecret());
      setState({ step: "done" });
    } catch (problem) {
      const step = toStep(problem);
      if (step === "failed") setJoinFailed(true);
      else setState({ step });
    } finally {
      setIsJoining(false);
    }
  }

  return (
    // The key makes the header look again once alerts are on.
    <PageShell key={state.step === "done" ? "done" : "start"} t={t} language={language}>
      <section className={`${cardStyle} space-y-4`}>
        <h1 className="font-display text-3xl leading-tight font-bold text-teal-950">
          {state.step === "done" ? t.family.alertsOn : t.join.title}
        </h1>

        {state.step === "loading" && <p role="status">{t.family.loading}</p>}
        {state.step === "bad_invite" && <Problem>{t.join.badInvite}</Problem>}
        {state.step === "not_configured" && <Problem>{t.family.notConfigured}</Problem>}
        {state.step === "failed" && (
          <>
            <Problem>{t.family.loadError}</Problem>
            <button type="button" className={plainButton} onClick={() => void load()}>
              {t.family.tryAgain}
            </button>
          </>
        )}

        {state.step === "ask" && (
          <>
            <div className="rounded-2xl bg-amber-100 px-4 py-3 text-amber-950">
              <p>{t.join.from}</p>
              <p className="text-xl font-bold wrap-anywhere">{state.email}</p>
              <p className="mt-2">{t.join.checkSender}</p>
            </div>
            <div className="flex gap-3">
              <Check aria-hidden className="mt-1 size-6 shrink-0 text-teal-800" />
              <div>
                <h2 className="font-bold">{t.join.seesTitle}</h2>
                <p>{t.join.sees}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <X aria-hidden className="mt-1 size-6 shrink-0 text-red-700" />
              <div>
                <h2 className="font-bold">{t.join.neverTitle}</h2>
                <p>{t.join.never}</p>
              </div>
            </div>
            <p>{t.join.stopAnytime}</p>
            {joinFailed && <Problem>{t.family.actionError}</Problem>}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={mainButton} disabled={isJoining} onClick={agree}>
                {t.join.agree}
              </button>
              <Link href="/check" className={plainButton}>
                {t.join.decline}
              </Link>
            </div>
          </>
        )}

        {state.step === "done" && (
          <>
            <p role="status">{t.join.done}</p>
            <p>{t.join.stopAnytime}</p>
            <div className="space-y-2 rounded-2xl bg-teal-50 p-4">
              <p>{t.callFamily.setUp}</p>
              <CallFamily t={t} />
            </div>
            <Link href="/check" className={`${mainButton} w-fit`}>
              {t.join.startChecking}
            </Link>
          </>
        )}
      </section>
    </PageShell>
  );
}
