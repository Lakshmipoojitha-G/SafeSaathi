import type { ReactNode } from "react";

export function Problem({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-xl bg-amber-100 px-3 py-2 text-amber-950">
      {children}
    </p>
  );
}
