"use client";

import Link from "next/link";
import { ImageIcon, MessageSquareText, Smartphone, Trash2, Users } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { cardStyle, pageTitle, plainButton, sectionTitle } from "@/components/ui/styles";
import { messages } from "@/i18n";
import type { PrivacyTopic } from "@/i18n/types";
import { useLanguage } from "@/i18n/useLanguage";

const topics: { id: PrivacyTopic; Icon: typeof Users }[] = [
  { id: "messages", Icon: MessageSquareText },
  { id: "screenshots", Icon: ImageIcon },
  { id: "family", Icon: Users },
  { id: "device", Icon: Smartphone },
  { id: "deleting", Icon: Trash2 },
];

/** Keep this in step with what the code really does. */
export function PrivacyScreen() {
  const language = useLanguage();
  const t = messages[language];
  const p = t.privacyPage;

  return (
    <PageShell t={t} language={language}>
      <h1 className={pageTitle}>{p.title}</h1>
      <p>{p.intro}</p>
      {topics.map(({ id, Icon }) => (
        <section key={id} className={`${cardStyle} flex gap-4`}>
          <Icon aria-hidden className="mt-0.5 size-7 shrink-0 text-teal-800" />
          <div className="min-w-0 flex-1">
            <h2 className={sectionTitle}>{p.topics[id].title}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {p.topics[id].points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            {id === "deleting" && (
              <Link href="/family" className={`${plainButton} mt-4 w-fit`}>
                {p.openFamily}
              </Link>
            )}
          </div>
        </section>
      ))}
    </PageShell>
  );
}
