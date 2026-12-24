import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { checkMessage } from "./checkMessage";
import { checkWithAi } from "./checkWithAi";

vi.mock("server-only", () => ({}));

const explanation = { en: "It asks for a code.", te: "కోడ్ అడుగుతోంది.", hi: "यह कोड माँगता है।" };
const scam = "Your account will be blocked today. Share your OTP.";
const warning = "Send me 5000 rupees today please";
const ordinary = "Mom, I have left the office. I will be home by eight.";
const fetchMock = vi.fn();

/** Same shape as a real reply from Google's Interactions API. */
function reply(answer: unknown) {
  const text = typeof answer === "string" ? answer : JSON.stringify(answer);
  return Response.json({
    status: "completed",
    steps: [{ type: "thought" }, { type: "model_output", content: [{ type: "text", text }] }],
  });
}

beforeEach(() => {
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("AI never lowers a warning", async () => {
  for (const text of [scam, warning]) {
    fetchMock.mockResolvedValueOnce(reply({ risk: "none", explanation }));
    expect(await checkWithAi(text)).toEqual(checkMessage(text));
  }
  fetchMock.mockResolvedValueOnce(reply({ risk: "suspicious", explanation }));
  expect(await checkWithAi(scam)).toMatchObject({ verdict: "scam", explanation });
});

test("AI raises a warning by one level only", async () => {
  fetchMock.mockResolvedValueOnce(reply({ risk: "scam", explanation }));
  expect(await checkWithAi(ordinary)).toMatchObject({ verdict: "suspicious", reasons: ["ai_noticed"], explanation });
  fetchMock.mockResolvedValueOnce(reply({ risk: "scam", explanation }));
  expect(await checkWithAi(warning)).toMatchObject({ verdict: "scam" });
});

test("a language the rules can't read is only warned about, never cleared", async () => {
  const tamil = "உங்கள் வங்கி கணக்கு முடக்கப்படும் உடனே அழைக்கவும்";
  fetchMock.mockResolvedValueOnce(reply({ risk: "scam", explanation }));
  expect(await checkWithAi(tamil)).toMatchObject({ verdict: "suspicious" });
  fetchMock.mockResolvedValueOnce(reply({ risk: "none", explanation }));
  expect(await checkWithAi(tamil)).toEqual({ kind: "not_checked" });
});

test("the rules still answer when AI fails", async () => {
  const failures = [
    () => fetchMock.mockResolvedValueOnce(new Response("", { status: 429 })),
    () => fetchMock.mockResolvedValueOnce(new Response("", { status: 401 })),
    () => fetchMock.mockRejectedValueOnce(new DOMException("slow", "TimeoutError")),
    () => fetchMock.mockResolvedValueOnce(new Response("<html>")),
    () => fetchMock.mockResolvedValueOnce(reply("not json")),
    () => fetchMock.mockResolvedValueOnce(reply("null")),
    () => fetchMock.mockResolvedValueOnce(reply({ risk: "safe", explanation })),
    () => fetchMock.mockResolvedValueOnce(Response.json({ status: "incomplete" })),
  ];
  for (const fail of failures) {
    fail();
    expect(await checkWithAi(scam)).toEqual(checkMessage(scam));
  }
  expect(fetchMock).toHaveBeenCalledTimes(failures.length);
});

test("a clean result says when AI couldn't check it", async () => {
  fetchMock.mockResolvedValueOnce(new Response("", { status: 429 }));
  expect(await checkWithAi(ordinary)).toMatchObject({ verdict: "no_signs", aiUnavailable: true });
  fetchMock.mockResolvedValueOnce(reply({ risk: "none", explanation }));
  expect(await checkWithAi(ordinary)).not.toHaveProperty("aiUnavailable");
});

test("tries once more when Google is busy", async () => {
  fetchMock.mockResolvedValueOnce(new Response("", { status: 503 }));
  fetchMock.mockResolvedValueOnce(reply({ risk: "scam", explanation }));
  expect(await checkWithAi(ordinary)).toMatchObject({ verdict: "suspicious" });
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("text with a number, link or missing language is not shown", async () => {
  for (const bad of [
    { ...explanation, en: "Call the bank on 98765 43210." },
    { ...explanation, hi: "मदद: ९८७६५४३२१०" },
    { ...explanation, te: "help.xyz చూడండి: https://help.xyz" },
    { ...explanation, en: "x".repeat(401) },
    { en: "Only English" },
  ]) {
    fetchMock.mockResolvedValueOnce(reply({ risk: "scam", explanation: bad }));
    const result = await checkWithAi(scam);
    expect(result).toMatchObject({ verdict: "scam" });
    expect(result).toHaveProperty("explanation", undefined);
  }
});

test("private details are hidden and storage is off", async () => {
  fetchMock.mockResolvedValueOnce(reply({ risk: "scam", explanation }));
  await checkWithAi("Send OTP 482913 to 9876543210 or ravi@okaxis");
  const body = fetchMock.mock.calls[0][1].body as string;
  expect(body).not.toMatch(/482913|9876543210|ravi/);
  expect(JSON.parse(body).store).toBe(false);
});

test("nothing is sent without a key or for very short messages", async () => {
  await checkWithAi("hi");
  vi.stubEnv("GEMINI_API_KEY", "");
  expect(await checkWithAi(scam)).toEqual(checkMessage(scam));
  expect(fetchMock).not.toHaveBeenCalled();
});
