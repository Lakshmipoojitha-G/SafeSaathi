"use client";

import { useEffect, useRef, useState } from "react";
import { samples } from "@/content/samples";
import { te } from "@/content/te";
import { requestCheck } from "@/services/checkApi";
import { MAX_MESSAGE_LENGTH, type CheckResult } from "@/types/check";
import { VerdictCard } from "./VerdictCard";

type ChatMessage =
  | { id: number; from: "user"; text: string }
  | { id: number; from: "bot"; result: CheckResult }
  | { id: number; from: "error" };

type NewMessage = ChatMessage extends infer M
  ? M extends ChatMessage
    ? Omit<M, "id">
    : never
  : never;

export function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Show the top of the newest message, so a long reply never hides its verdict.
    logRef.current?.lastElementChild?.scrollIntoView({ block: "start" });
  }, [messages, isChecking]);

  function addMessage(message: NewMessage) {
    setMessages((current) => [
      ...current,
      { ...message, id: current.length } as ChatMessage,
    ]);
  }

  async function send(rawText: string) {
    const text = rawText.trim();
    if (!text || isChecking) return;

    addMessage({ from: "user", text });
    setIsChecking(true);
    try {
      addMessage({ from: "bot", result: await requestCheck(text) });
    } catch {
      addMessage({ from: "error" });
      // Give the text back so it can be sent again without retyping.
      setDraft((current) => current || text);
    } finally {
      setIsChecking(false);
    }
  }

  function sendDraft() {
    if (!draft.trim() || isChecking) return;
    setDraft("");
    void send(draft);
  }

  return (
    <div className="mx-auto flex h-dvh w-full max-w-xl flex-col bg-[#efeae2] text-lg leading-relaxed text-slate-900">
      <header className="bg-teal-800 px-4 py-3 text-white">
        <h1 className="text-xl font-bold">{te.appName}</h1>
        <p className="text-base">{te.tagline}</p>
      </header>
      <p className="bg-amber-100 px-4 py-2 text-base text-amber-950">
        {te.demoNotice}
      </p>

      <main className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
        <BotBubble>{te.greeting}</BotBubble>

        <div className="space-y-2">
          <p className="text-base text-slate-700">{te.trySample}</p>
          <div className="flex flex-wrap gap-2">
            {samples.map((sample) => (
              <button
                key={sample.label}
                type="button"
                disabled={isChecking}
                onClick={() => void send(sample.text)}
                className="min-h-12 rounded-full border border-teal-800 bg-white px-4 text-base text-teal-900 hover:bg-teal-50 disabled:opacity-60"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={logRef}
          role="log"
          aria-live="polite"
          className="space-y-3 *:scroll-mt-3"
        >
          {messages.map((message) => (
            <MessageRow key={message.id} message={message} />
          ))}
          {isChecking && <BotBubble>{te.checking}</BotBubble>}
        </div>
      </main>

      <footer className="bg-[#f0f2f5] px-3 pt-2 pb-3">
        <a
          href="tel:1930"
          className="mb-2 flex min-h-12 items-center justify-center rounded-xl bg-red-50 px-3 text-center text-base font-bold text-red-800 underline"
        >
          {te.helpline}
        </a>
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            sendDraft();
          }}
        >
          <textarea
            aria-label={te.inputLabel}
            placeholder={te.inputPlaceholder}
            rows={2}
            maxLength={MAX_MESSAGE_LENGTH}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="min-w-0 flex-1 resize-none rounded-2xl border border-slate-400 bg-white px-4 py-2"
          />
          <button
            type="submit"
            disabled={isChecking || !draft.trim()}
            className="min-h-12 rounded-full bg-teal-800 px-5 font-bold text-white hover:bg-teal-900 disabled:bg-slate-500"
          >
            {te.send}
          </button>
        </form>
      </footer>
    </div>
  );
}

function MessageRow({ message }: { message: ChatMessage }) {
  if (message.from === "user") {
    return (
      <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-4 py-2 wrap-anywhere whitespace-pre-wrap shadow-sm">
        {message.text}
      </div>
    );
  }
  if (message.from === "error") return <BotBubble>{te.error}</BotBubble>;
  if (message.result.kind === "not_checked") {
    return <BotBubble>{message.result.message}</BotBubble>;
  }
  return (
    <div className="max-w-[92%]">
      <VerdictCard result={message.result} />
    </div>
  );
}

function BotBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-4 py-2 shadow-sm">
      {children}
    </div>
  );
}
