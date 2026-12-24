import type { Metadata } from "next";
import { JoinScreen } from "@/components/family/JoinScreen";

export const metadata: Metadata = {
  title: "SafeSaathi: family invite",
  robots: { index: false },
};

export default function JoinPage() {
  return <JoinScreen />;
}
