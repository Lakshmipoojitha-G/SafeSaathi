import { expect, test } from "vitest";
import { messages } from "./index";

/** Catches sentences attached to the wrong id, which TypeScript can't see. */
test.each([
  ["fee_first", /fee/, /ఫీజు/, /फ़ीस/],
  ["too_good", /prize/, /బహుమతి/, /इनाम/],
  ["parcel_problem", /parcel/, /పార్శిల్/, /पार्सल/],
  ["payment_request", /approve/, /ఆమోది/, /मंज़ूर/],
  ["power_cut_threat", /power/, /కరెంట్/, /बिजली/],
  ["account_threat", /SIM/, /సిమ్/, /सिम/],
  ["installs_app", /app/, /యాప్/, /ऐप/],
  ["receive_needs_no_pin", /receive/, /QR/, /QR/],
  ["asks_secret", /OTP/, /OTP/, /OTP/],
  ["unknown_link", /link/, /లింక్/, /लिंक/],
  ["personal_number", /mobile number/, /మొబైల్/, /मोबाइल/],
  ["new_number", /new number/, /కొత్త నంబర్/, /नए नंबर/],
  ["emergency_story", /emergency/, /అత్యవసరం/, /इमरजेंसी/],
  ["mistaken_payment", /mistake/, /పొరపాటున/, /गलती/],
] as const)("%s", (id, en, te, hi) => {
  expect(messages.en.reasons[id]).toMatch(en);
  expect(messages.te.reasons[id]).toMatch(te);
  expect(messages.hi.reasons[id]).toMatch(hi);
});
