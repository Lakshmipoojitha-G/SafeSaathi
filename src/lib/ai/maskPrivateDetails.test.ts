import { expect, test } from "vitest";
import { maskPrivateDetails } from "./maskPrivateDetails";

test.each([
  ["Call 98765 43210 now", "Call [number] now"],
  ["Call +91-9876543210", "Call [number]"],
  ["OTP is 4821", "OTP is [number]"],
  ["మీ OTP ౪౮౨౧౩౩", "మీ OTP [number]"],
  ["आधार १२३४ ५६७८ ९०१२", "आधार [number]"],
  ["Aadhaar 1234 5678 9012, PAN ABCDE1234F", "Aadhaar [number], PAN [id]"],
  ["pay ravi.k@okaxis or mail ravi@gmail.com", "pay [id] or mail [id]"],
  ["my password is Ravi@12", "my password is [hidden]"],
  ["open https://bad.xyz/u/ravi?t=998877", "open [link to bad.xyz]"],
  ["see you at 5 pm", "see you at 5 pm"],
])("%s", (text, expected) => {
  expect(maskPrivateDetails(text)).toBe(expected);
});
