import type { Metadata } from "next";
import { Noto_Sans_Telugu } from "next/font/google";
import "./globals.css";

const notoTelugu = Noto_Sans_Telugu({
  variable: "--font-noto-telugu",
  subsets: ["telugu", "latin"],
});

export const metadata: Metadata = {
  title: "SafeSaathi | సేఫ్ సాథి",
  description: "Telugu scam message checker for parents",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="te" className={`${notoTelugu.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
