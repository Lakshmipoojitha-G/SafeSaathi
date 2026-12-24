import { describe, expect, test } from "vitest";
import { messages } from "@/i18n";
import { checkMessage } from "./checkMessage";
import { isKnownSite } from "./links";
import { ordinaryMessages, riskyMessages, trickyMessages, unreadableMessages } from "./testMessages";

describe("risky messages", () => {
  test.each(riskyMessages)("%s", (text, verdict, scamType) => {
    expect(checkMessage(text)).toMatchObject({ verdict, scamType });
  });
});

describe("tricky messages raise a warning", () => {
  test.each(trickyMessages)("%s", (text) => {
    const result = checkMessage(text);
    expect(result.kind === "verdict" && result.verdict).toMatch(/^(scam|suspicious)$/);
  });
});

describe("ordinary messages raise no alarm", () => {
  test.each(ordinaryMessages)("%s", (text) => {
    expect(checkMessage(text)).toMatchObject({ verdict: "no_signs" });
  });
});

describe("messages we can't read are never called clean", () => {
  test.each(unreadableMessages)("%s", (text) => {
    expect(checkMessage(text)).toEqual({ kind: "not_checked" });
  });
});

test("example buttons give the same result in every language", () => {
  for (const { samples } of Object.values(messages)) {
    expect(checkMessage(samples.police.text)).toMatchObject({ verdict: "scam" });
    expect(checkMessage(samples.parcel.text)).toMatchObject({ verdict: "suspicious" });
    expect(checkMessage(samples.family.text)).toMatchObject({ verdict: "no_signs" });
  }
});

test("scam-awareness posts are not called scams", () => {
  const post = "Police: beware of digital arrest calls. Do not pay. Call 1930.";
  expect(checkMessage(post)).toMatchObject({ verdict: "suspicious" });
});

test("every risky result explains itself and says what to do", () => {
  for (const [text] of riskyMessages) {
    const result = checkMessage(text);
    if (result.kind !== "verdict") throw new Error(text);
    expect(result.reasons.length, text).toBeGreaterThan(0);
    expect(result.actions.length, text).toBeGreaterThan(1);
  }
});

test("lookalike addresses are not trusted", () => {
  expect(isKnownSite("https://www.onlinesbi.sbi/login")).toBe(true);
  expect(isKnownSite("https://sbi.co.in.evil.xyz")).toBe(false);
  expect(isKnownSite("https://sbi.co.in@evil.xyz")).toBe(false);
  expect(isKnownSite("https://fakesbi.co.in")).toBe(false);
});

test("the longest allowed message is checked quickly", () => {
  for (const chunk of ["send ", "otp ", "do not share ", "a.", "పంపండి ", "9876543210 "]) {
    const start = performance.now();
    checkMessage(chunk.repeat(4000).slice(0, 4000));
    expect(performance.now() - start, chunk).toBeLessThan(500);
  }
});
