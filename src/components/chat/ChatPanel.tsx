"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { House, ImagePlus, Package, Phone, SendHorizontal, Siren } from "lucide-react";
import type { Language } from "@/i18n";
import type { Messages, SampleId } from "@/i18n/types";
import { requestCheck } from "@/services/checkApi";
import { MAX_MESSAGE_LENGTH, type CheckResult } from "@/types/check";
import { ScreenshotPreview } from "./ScreenshotPreview";
import { useScreenshot } from "./useScreenshot";
import { VerdictCard } from "./VerdictCard";

type NewMessage =
  | { from: "user"; text: string }
  | { from: "bot"; result: CheckResult }
  | { from: "error" };

type ChatMessage = NewMessage & { id: number };

const sampleButtons: { id: SampleId; Icon: typeof House }[] = [
  { id: "police", Icon: Siren },
  { id: "parcel", Icon: Package },
  { id: "family", Icon: House },
];

type Props = { t: Messages; language: Language; banner: ReactNode };

export function ChatPanel({ t, language, banner }: Props) {
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const scrollRef = useRef<HTMLElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const screenshot = useScreenshot((text) =>
    // Keeps anything already typed.
    setDraft((current) =>
      [current.trim(), text].filter(Boolean).join("\n").slice(0, MAX_MESSAGE_LENGTH),
    ),
  );
  const isReading = screenshot.state.status === "reading";

  useEffect(() => {
    // Show the top of the newest message, so a long reply never hides its verdict.
    // offsetTop ignores the entry animation, which would throw off the position.
    const newest = logRef.current?.lastElementChild;
    if (newest instanceof HTMLElement) {
      scrollRef.current?.scrollTo({ top: newest.offsetTop - 12 });
    }
  }, [chat, isChecking]);

  function addMessage(message: NewMessage) {
    setChat((current) => [...current, { ...message, id: current.length }]);
  }

  async function send(rawText: string, isSample = false) {
    const text = rawText.trim();
    if (!text || isChecking) return;

    addMessage({ from: "user", text });
    setIsChecking(true);
    try {
      addMessage({ from: "bot", result: await requestCheck(text, isSample) });
    } catch {
      addMessage({ from: "error" });
      // Give the text back so it can be sent again without retyping.
      setDraft((current) => current || text);
    } finally {
      setIsChecking(false);
    }
  }

  function sendDraft() {
    if (!draft.trim() || isChecking || isReading) return;
    setDraft("");
    screenshot.clear();
    void send(draft);
  }

  return (
    <div className="flex min-h-0 flex-col overflow-hidden bg-white text-lg leading-relaxed text-slate-900 lg:rounded-3xl lg:border lg:border-teal-950/15">
      <p className="bg-amber-100 px-4 py-2 text-base text-amber-950 lg:px-6">
        {t.notice}
      </p>

      <main
        ref={scrollRef}
        className="relative flex-1 space-y-4 overflow-y-auto px-4 py-4 lg:px-6"
      >
        {banner}
        <BotBubble>
          {t.greeting}
          <span className="mt-2 block text-base text-slate-700">{t.privacy}</span>
        </BotBubble>

        <div>
          <p className="text-base text-slate-700">{t.trySample}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {sampleButtons.map(({ id, Icon }) => (
              <button
                key={id}
                type="button"
                disabled={isChecking}
                onClick={() => void send(t.samples[id].text, true)}
                className="flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border border-teal-800/40 px-4 text-base font-semibold text-teal-900 transition hover:border-teal-800 hover:bg-teal-50 active:scale-95 disabled:opacity-60"
              >
                <Icon aria-hidden className="size-5 text-teal-700" />
                {t.samples[id].label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={logRef}
          role="log"
          aria-live="polite"
          className="space-y-3"
        >
          {chat.map((message) => (
            <MessageRow
              key={message.id}
              message={message}
              t={t}
              language={language}
            />
          ))}
          {isChecking && (
            <BotBubble>
              {t.checking}
              <span aria-hidden className="ml-2 inline-flex gap-1">
                <span className="typing-dot" />
                <span className="typing-dot [animation-delay:.15s]" />
                <span className="typing-dot [animation-delay:.3s]" />
              </span>
            </BotBubble>
          )}
        </div>
      </main>

      <footer className="border-t border-teal-950/10 px-4 pt-3 pb-3 lg:px-6 lg:pb-5">
        <ScreenshotPreview state={screenshot.state} t={t} onClose={screenshot.clear} />
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            sendDraft();
          }}
        >
          <textarea
            aria-label={t.inputLabel}
            placeholder={t.inputPlaceholder}
            rows={screenshot.state.status === "ready" ? 5 : 2}
            maxLength={MAX_MESSAGE_LENGTH}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onPaste={(event) => {
              const image = [...event.clipboardData.files].find((file) =>
                file.type.startsWith("image/"),
              );
              if (!image) return;
              event.preventDefault();
              void screenshot.read(image);
            }}
            className="min-w-0 flex-1 resize-none rounded-2xl border border-slate-400 bg-white px-4 py-2 placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={isChecking || isReading || !draft.trim()}
            className="flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl bg-teal-900 px-5 font-bold text-white transition hover:bg-teal-800 active:scale-95 disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-600"
          >
            {t.send}
            <SendHorizontal aria-hidden className="size-5" />
          </button>
        </form>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = ""; // Lets the same file be chosen again.
              if (file) void screenshot.read(file);
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex min-h-11 cursor-pointer items-center gap-2 text-base font-bold text-teal-900 underline underline-offset-4"
          >
            <ImagePlus aria-hidden className="size-5" />
            {t.screenshot.add}
          </button>
          <a
            href="tel:1930"
            className="flex min-h-11 items-center gap-2 text-base font-bold text-red-800 underline underline-offset-4"
          >
            <Phone aria-hidden className="size-5" />
            {t.helpline}
          </a>
        </div>
      </footer>
    </div>
  );
}

type RowProps = { message: ChatMessage; t: Messages; language: Language };

function MessageRow({ message, t, language }: RowProps) {
  if (message.from === "user") {
    return (
      <div className="message-in ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-teal-900 px-4 py-2 wrap-anywhere whitespace-pre-wrap text-white">
        {message.text}
      </div>
    );
  }
  if (message.from === "error") return <BotBubble>{t.error}</BotBubble>;
  if (message.result.kind === "not_checked") {
    return <BotBubble>{t.notChecked}</BotBubble>;
  }
  return <VerdictCard result={message.result} t={t} language={language} />;
}

function BotBubble({ children }: { children: ReactNode }) {
  return (
    <div className="message-in w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-teal-50 px-4 py-2">
      {children}
    </div>
  );
}
