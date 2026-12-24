import type { Metadata } from "next";
import { PrivacyScreen } from "@/components/privacy/PrivacyScreen";

export const metadata: Metadata = { title: "SafeSaathi: your privacy" };

export default function PrivacyPage() {
  return <PrivacyScreen />;
}
