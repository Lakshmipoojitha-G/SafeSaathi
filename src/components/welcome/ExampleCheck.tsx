import { OctagonX } from "lucide-react";
import type { Messages } from "@/i18n/types";

/** Shows what an answer looks like: a scary message, then the verdict lands on it. */
export function ExampleCheck({ t }: { t: Messages }) {
  return (
    <figure className="mx-auto w-full max-w-md">
      <figcaption className="mb-2 text-base text-slate-700">{t.welcome.example}</figcaption>
      <div className="rounded-3xl bg-white p-5 pb-12 shadow-[0_18px_40px_-20px_rgb(4_47_46/0.45)]">
        <p className="w-fit rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3">
          {t.samples.police.text}
        </p>
      </div>
      <div className="stamp-in relative mx-4 -mt-8 rounded-2xl bg-red-700 px-5 py-4 text-white">
        <p className="flex items-center gap-3">
          <OctagonX aria-hidden className="size-10 shrink-0" />
          <span>
            <span className="font-display block text-2xl leading-tight font-bold">
              {t.verdicts.scam}
            </span>
            <span className="block text-base">{t.scamTypes.digital_arrest}</span>
          </span>
        </p>
        <p className="mt-2 font-semibold">{t.reasons.police_never_ask_money}</p>
      </div>
    </figure>
  );
}
