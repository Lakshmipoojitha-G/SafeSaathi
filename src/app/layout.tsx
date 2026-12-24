import type { Metadata } from "next";
import {
  Baloo_2,
  Baloo_Tammudu_2,
  Noto_Sans,
  Noto_Sans_Devanagari,
  Noto_Sans_Telugu,
} from "next/font/google";
import "./globals.css";

// Only the English fonts load up front; the others load when their script appears.
const display = Baloo_2({ variable: "--font-baloo", subsets: ["latin"] });
const displayTelugu = Baloo_Tammudu_2({
  variable: "--font-baloo-telugu",
  preload: false,
});
const body = Noto_Sans({ variable: "--font-noto", subsets: ["latin"] });
const bodyTelugu = Noto_Sans_Telugu({
  variable: "--font-noto-telugu",
  preload: false,
});
const bodyDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  preload: false,
});

const fontVariables = [display, displayTelugu, body, bodyTelugu, bodyDevanagari]
  .map((font) => font.variable)
  .join(" ");

export const metadata: Metadata = {
  title: "SafeSaathi: check a suspicious message",
  description:
    "Helps families spot scam messages, in English, Telugu and Hindi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
