import type { Metadata } from "next";
import { HelpScreen } from "@/components/help/HelpScreen";

export const metadata: Metadata = { title: "SafeSaathi: already paid? What to do now" };

export default function HelpPage() {
  return <HelpScreen />;
}
