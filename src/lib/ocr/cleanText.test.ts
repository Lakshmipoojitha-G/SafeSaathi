import { expect, test } from "vitest";
import { checkMessage } from "@/lib/checker/checkMessage";
import { cleanText } from "./cleanText";

test("removes times and stray marks, and keeps messages apart", () => {
  expect(
    cleanText("< |\nYour  account is blocked. 10:42 AM\nCall now\n9:05 pm ✓✓\n\nThird message"),
  ).toBe("Your account is blocked.\nCall now\nThird message");
});

test("keeps amounts, links and Indian scripts", () => {
  const text = "Pay Rs 1200.50\n\nhttp://bad.example/a\n\nడబ్బు పంపండి\n\nपैसे भेजें";
  expect(cleanText(text)).toBe(text.replace(/\n\n/g, "\n"));
});

test("a sentence wrapped by the phone screen still triggers the rules", () => {
  const wrapped = "नमस्ते, आपके फ़ोन पर आया OTP\nबताएं 10:42 AM";
  expect(checkMessage(cleanText(wrapped))).toMatchObject({ verdict: "scam" });
});
