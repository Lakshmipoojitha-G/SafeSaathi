import type { Metadata } from "next";
import { CheckScreen } from "@/components/check/CheckScreen";

export const metadata: Metadata = { title: "SafeSaathi: check a message" };

export default function CheckPage() {
  return <CheckScreen />;
}
