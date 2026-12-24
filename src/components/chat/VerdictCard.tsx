import { te } from "@/content/te";
import type { CheckResult, Verdict } from "@/types/check";

const styles: Record<Verdict, { icon: string; header: string }> = {
  scam: { icon: "✕", header: "bg-red-700 text-white" },
  suspicious: { icon: "!", header: "bg-amber-300 text-amber-950" },
  no_signs: { icon: "i", header: "bg-slate-600 text-white" },
};

type Props = { result: Extract<CheckResult, { kind: "verdict" }> };

export function VerdictCard({ result }: Props) {
  const { icon, header } = styles[result.verdict];

  return (
    <div className="overflow-hidden rounded-2xl rounded-tl-sm bg-white shadow-sm">
      <div className={`flex items-center gap-3 px-4 py-3 ${header}`}>
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-current font-bold"
        >
          {icon}
        </span>
        <p className="text-xl font-bold">{te.verdicts[result.verdict]}</p>
        {result.isSample && (
          <span className="ml-auto shrink-0 rounded-full border border-current px-2 text-sm">
            {te.sampleTag}
          </span>
        )}
      </div>
      <div className="space-y-4 px-4 py-4">
        <Section title={te.whatToDo} items={result.actions} />
        <Section title={te.why} items={result.reasons} />
      </div>
    </div>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h2 className="font-bold">{title}</h2>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
