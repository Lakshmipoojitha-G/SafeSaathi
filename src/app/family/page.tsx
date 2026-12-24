import type { Metadata } from "next";
import { Suspense } from "react";
import { FamilyScreen } from "@/components/family/FamilyScreen";

export const metadata: Metadata = { title: "SafeSaathi: family alerts" };

export default function FamilyPage({ searchParams }: PageProps<"/family">) {
  return (
    <Suspense>
      <Screen searchParams={searchParams} />
    </Suspense>
  );
}

async function Screen({ searchParams }: Pick<PageProps<"/family">, "searchParams">) {
  return <FamilyScreen linkFailed={(await searchParams).link === "failed"} />;
}
