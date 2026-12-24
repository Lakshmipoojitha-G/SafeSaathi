"use client";

import { useState, type FormEvent } from "react";
import { Phone } from "lucide-react";
import type { Messages } from "@/i18n/types";
import { Problem } from "./Problem";
import { mainButton, plainButton } from "./styles";
import { cleanNumber, saveFamilyNumber, useFamilyNumber } from "./useFamilyNumber";

/** One tap calls the family. The first time, it asks for the number. */
export function CallFamily({ t }: { t: Messages }) {
  const c = t.callFamily;
  const saved = useFamilyNumber();
  const [isEditing, setIsEditing] = useState(false);
  const [typed, setTyped] = useState("");
  const [isBad, setIsBad] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    const number = cleanNumber(typed);
    setIsBad(!number);
    if (!number) return;
    saveFamilyNumber(number);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <form onSubmit={save} noValidate className="space-y-2">
        <label className="block">
          <span className="font-bold">{c.label}</span>
          <input
            type="tel"
            autoComplete="off"
            autoFocus
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            className="mt-1 block min-h-12 w-full rounded-2xl border border-slate-400 bg-white px-4"
          />
        </label>
        {isBad && <Problem>{c.badNumber}</Problem>}
        <p className="text-base text-slate-700">{c.staysHere}</p>
        <div className="flex gap-2">
          <button type="submit" className={mainButton}>
            {c.save}
          </button>
          <button type="button" className={plainButton} onClick={() => setIsEditing(false)}>
            {c.cancel}
          </button>
        </div>
      </form>
    );
  }

  function edit() {
    setTyped(saved ?? "");
    setIsBad(false);
    setIsEditing(true);
  }

  if (!saved) {
    return (
      <button type="button" className={`${mainButton} w-full`} onClick={edit}>
        <Phone aria-hidden className="size-5 shrink-0" />
        {c.call}
      </button>
    );
  }
  return (
    <div>
      <a href={`tel:${saved}`} className={`${mainButton} w-full`}>
        <Phone aria-hidden className="size-5 shrink-0" />
        {c.call}
      </a>
      <button
        type="button"
        onClick={edit}
        className="min-h-11 cursor-pointer text-base text-slate-700 underline underline-offset-4"
      >
        {c.change} ({saved})
      </button>
    </div>
  );
}
