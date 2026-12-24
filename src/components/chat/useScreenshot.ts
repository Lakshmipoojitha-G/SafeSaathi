"use client";

import { useEffect, useRef, useState } from "react";
import { readScreenshot } from "@/lib/ocr/readScreenshot";

export type ScreenshotState =
  | { status: "none" }
  | { status: "reading"; url: string; progress: number }
  | { status: "ready"; url: string; isUnclear: boolean }
  | { status: "failed"; reason: "no_text" | "error" };

export function useScreenshot(onText: (text: string) => void) {
  const [state, setState] = useState<ScreenshotState>({ status: "none" });
  const current = useRef<{ url: string; controller: AbortController } | null>(null);

  function stopCurrent() {
    if (!current.current) return;
    current.current.controller.abort();
    URL.revokeObjectURL(current.current.url);
    current.current = null;
  }

  useEffect(() => stopCurrent, []);

  function clear() {
    stopCurrent();
    setState({ status: "none" });
  }

  async function read(file: File) {
    stopCurrent();
    const job = { url: URL.createObjectURL(file), controller: new AbortController() };
    current.current = job;
    const isCurrent = () => current.current === job;
    const { url } = job;
    setState({ status: "reading", url, progress: 0 });

    try {
      const result = await readScreenshot(
        file,
        (progress) => {
          if (isCurrent()) setState({ status: "reading", url, progress });
        },
        job.controller.signal,
      );
      if (!isCurrent()) return;
      if (result.text) {
        setState({ status: "ready", url, isUnclear: result.isUnclear });
        onText(result.text);
        return;
      }
      stopCurrent();
      setState({ status: "failed", reason: "no_text" });
    } catch {
      // A cancelled or replaced picture isn't an error.
      if (!isCurrent()) return;
      stopCurrent();
      setState({ status: "failed", reason: "error" });
    }
  }

  return { state, read, clear };
}
