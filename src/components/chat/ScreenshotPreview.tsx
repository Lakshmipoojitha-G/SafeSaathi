import { X } from "lucide-react";
import type { Messages } from "@/i18n/types";
import type { ScreenshotState } from "./useScreenshot";

type Props = { state: ScreenshotState; t: Messages; onClose: () => void };

export function ScreenshotPreview({ state, t, onClose }: Props) {
  if (state.status === "none") return null;

  return (
    <div className="message-in mb-3 flex items-center gap-3 rounded-2xl bg-teal-50 p-3 text-base">
      {state.status !== "failed" && (
        // A local preview of the person's own file, so next/image can't help.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={state.url}
          alt={t.screenshot.alt}
          className="h-20 w-14 shrink-0 rounded-lg border border-teal-900/20 object-cover object-top"
        />
      )}
      <div role="status" className="min-w-0 flex-1">
        {state.status === "reading" && (
          <>
            <p className="font-bold">{t.screenshot.reading}</p>
            <p className="text-slate-700">{t.screenshot.privacy}</p>
            <progress
              aria-label={t.screenshot.reading}
              value={state.progress > 0 ? state.progress : undefined}
              className="mt-1 h-2 w-full accent-teal-800"
            />
          </>
        )}
        {state.status === "ready" && (
          <p className={state.isUnclear ? "font-bold text-amber-950" : undefined}>
            {state.isUnclear ? t.screenshot.unclear : t.screenshot.ready}
          </p>
        )}
        {state.status === "failed" && (
          <p>{state.reason === "no_text" ? t.screenshot.noText : t.screenshot.error}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={t.screenshot.remove}
        className="grid size-11 shrink-0 cursor-pointer place-items-center self-start rounded-full hover:bg-teal-100"
      >
        <X aria-hidden className="size-5" />
      </button>
    </div>
  );
}
