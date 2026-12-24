"use client";

import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { Problem } from "@/components/ui/Problem";
import { cardStyle, mainButton } from "@/components/ui/styles";
import type { Messages } from "@/i18n/types";
import { FamilyApiError, sendSignInLink } from "@/services/familyApi";

type Props = { t: Messages; linkFailed: boolean };

export function SignInForm({ t, linkFailed }: Props) {
  const f = t.family;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  // Looked up here, not saved as a sentence, so it follows the chosen language.
  const errorTexts: Record<string, string> = {
    bad_email: f.badEmail,
    too_many_emails: f.tooManyEmails,
    email_not_allowed: f.emailNotAllowed,
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    setState("sending");
    setError(null);
    try {
      await sendSignInLink(email);
      setState("sent");
    } catch (problem) {
      setError(problem instanceof FamilyApiError ? problem.message : "failed");
      setState("idle");
    }
  }

  return (
    <section className={`${cardStyle} space-y-3`}>
      <h2 className="font-display text-2xl font-bold">{f.signInTitle}</h2>
      <p>{f.signInIntro}</p>
      {state === "sent" ? (
        <p role="status" className="rounded-xl bg-teal-50 px-3 py-2 text-teal-950">
          {f.checkEmail}
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-3">
          {linkFailed && !error && <Problem>{f.linkFailed}</Problem>}
          {error && <Problem>{errorTexts[error] ?? f.actionError}</Problem>}
          <label className="block">
            <span className="font-bold">{f.email}</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 block min-h-12 w-full rounded-2xl border border-slate-400 px-4"
            />
          </label>
          <button
            type="submit"
            disabled={state === "sending" || !email.trim()}
            className={`${mainButton} w-full sm:w-auto`}
          >
            <Mail aria-hidden className="size-5 shrink-0" />
            {f.sendLink}
          </button>
        </form>
      )}
    </section>
  );
}
