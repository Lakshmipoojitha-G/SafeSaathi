"use client";

import { useRef, useState } from "react";
import { ClipboardPaste, House, ImagePlus, Package, Siren } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { Problem } from "@/components/ui/Problem";
import { cardStyle, mainButton, pageTitle, plainButton } from "@/components/ui/styles";
import { messages } from "@/i18n";
import type { SampleId } from "@/i18n/types";
import { useLanguage } from "@/i18n/useLanguage";
import { requestCheck } from "@/services/checkApi";
import { MAX_MESSAGE_LENGTH, type CheckResult } from "@/types/check";
import { ResultView } from "./ResultView";
import { ScreenshotPreview } from "./ScreenshotPreview";
import { useScreenshot } from "./useScreenshot";

const samples: { id: SampleId; Icon: typeof House }[] = [
  { id: "police", Icon: Siren },
  { id: "parcel", Icon: Package },
  { id: "family", Icon: House },
];

type Verdict = Extract<CheckResult, { kind: "verdict" }>;
type Notice = "error" | "not_checked" | "paste_blocked" | "nothing_copied";

const bigButton =
  "flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-teal-900 bg-white px-3 py-3 text-center leading-snug font-bold text-teal-950 transition hover:bg-teal-50 active:scale-95 disabled:opacity-60";

/** One job per screen: first the message, then the answer. */
export function CheckScreen() {
  const language = useLanguage();
  const t = messages[language];
  const [draft, setDraft] = useState("");
  const [answer, setAnswer] = useState<{ text: string; result: Verdict } | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // Keeps anything already typed.
  const addText = (text: string) =>
    setDraft((current) =>
      [current.trim(), text.trim()].filter(Boolean).join("\n").slice(0, MAX_MESSAGE_LENGTH),
    );
  const screenshot = useScreenshot(addText);
  const isReading = screenshot.state.status === "reading";

  const notices: Record<Notice, string> = {
    error: t.error,
    not_checked: t.notChecked,
    paste_blocked: t.check.pasteBlocked,
    nothing_copied: t.check.nothingCopied,
  };

  async function paste() {
    setNotice(null);
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) addText(text);
      else setNotice("nothing_copied");
    } catch {
      // Some browsers never allow this, and people can say no.
      setNotice("paste_blocked");
      textRef.current?.focus();
    }
  }

  function readImage(file: File) {
    setNotice(null);
    void screenshot.read(file);
  }

  async function check(rawText: string, isSample = false) {
    const text = rawText.trim();
    if (!text || isChecking || isReading) return;
    setNotice(null);
    setIsChecking(true);
    try {
      const result = await requestCheck(text, isSample);
      if (result.kind === "not_checked") {
        setNotice("not_checked");
      } else {
        setAnswer({ text, result });
        screenshot.clear();
        setDraft("");
      }
    } catch {
      setNotice("error"); // The text stays, so it can be sent again.
    } finally {
      setIsChecking(false);
    }
  }

  if (answer) {
    return (
      <PageShell t={t} language={language}>
        <ResultView
          result={answer.result}
          text={answer.text}
          t={t}
          language={language}
          onAgain={() => {
            setAnswer(null);
            window.scrollTo({ top: 0 });
          }}
        />
      </PageShell>
    );
  }

  return (
    <PageShell t={t} language={language}>
      <h1 className={pageTitle}>{t.check.title}</h1>

      <section className={`${cardStyle} space-y-4`}>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className={bigButton} disabled={isChecking} onClick={paste}>
            <ClipboardPaste aria-hidden className="size-8 text-teal-800" />
            {t.check.paste}
          </button>
          <button
            type="button"
            className={bigButton}
            disabled={isChecking}
            onClick={() => fileRef.current?.click()}
          >
            <ImagePlus aria-hidden className="size-8 text-teal-800" />
            {t.screenshot.add}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = ""; // Lets the same file be chosen again.
              if (file) readImage(file);
            }}
          />
        </div>

        <ScreenshotPreview state={screenshot.state} t={t} onClose={screenshot.clear} />

        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            void check(draft);
          }}
        >
          <textarea
            ref={textRef}
            aria-label={t.inputLabel}
            placeholder={t.check.placeholder}
            rows={draft ? 6 : 3}
            maxLength={MAX_MESSAGE_LENGTH}
            readOnly={isChecking}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onPaste={(event) => {
              const image = [...event.clipboardData.files].find((file) =>
                file.type.startsWith("image/"),
              );
              if (!image) return;
              event.preventDefault();
              readImage(image);
            }}
            className="block w-full resize-none rounded-2xl border border-slate-400 bg-white px-4 py-3 placeholder:text-slate-600"
          />
          <p className="text-base font-semibold text-slate-800">{t.check.noSecrets}</p>
          {notice && <Problem>{notices[notice]}</Problem>}
          <button
            type="submit"
            disabled={isChecking || isReading || !draft.trim()}
            className={`${mainButton} min-h-14 w-full text-xl`}
          >
            {isChecking ? t.checking : t.send}
            {isChecking && (
              <span aria-hidden className="inline-flex gap-1">
                <span className="typing-dot" />
                <span className="typing-dot [animation-delay:.15s]" />
                <span className="typing-dot [animation-delay:.3s]" />
              </span>
            )}
          </button>
        </form>

        <details className="text-base text-slate-700">
          <summary className="min-h-11 cursor-pointer content-center font-semibold underline underline-offset-4">
            {t.check.privacyTitle}
          </summary>
          <p>{t.privacy}</p>
        </details>
      </section>

      <section>
        <h2 className="text-base text-slate-700">{t.trySample}</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {samples.map(({ id, Icon }) => (
            <button
              key={id}
              type="button"
              disabled={isChecking || isReading}
              onClick={() => void check(t.samples[id].text, true)}
              className={plainButton}
            >
              <Icon aria-hidden className="size-5 shrink-0 text-teal-700" />
              {t.samples[id].label}
            </button>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
