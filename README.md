# SafeSaathi

A scam message checker for parents, in English, Telugu and Hindi. Paste a suspicious message and get a plain answer: scam, suspicious, or no scam signs found, with the reasons and what to do next.

**Status: step 4 of 6.** Messages are checked by hand-written rules, with an optional second look by AI. Both can miss scams or flag honest messages, so treat a result as advice, not proof.

## Run it

```bash
npm install
npm run dev
```

To turn on AI, copy `.env.example` to `.env.local`, add a free key from [Google AI Studio](https://aistudio.google.com/apikey) and restart. Without a key, the rules work on their own.

Run the tests with `npm test`.

Open the address shown in the terminal.

## How it fits together

| Folder | Purpose |
|---|---|
| `src/components/home` | Page layout, language switch and illustration |
| `src/components/chat` | Chat screen |
| `src/services` | Calls from the screen to the API |
| `src/app/api/check` | API that receives a message |
| `src/lib/checker` | Decides the verdict |
| `src/i18n` | All wording and example messages, one file per language |

## How a message is checked

1. `normalize.ts` makes different spellings and typing tricks look the same.
2. `signals.ts` finds signs such as "asks for an OTP" or "threatens arrest".
3. `rules.ts` decides which combinations mean scam or suspicious.
4. `checkMessage.ts` picks the strongest result.
5. `checkWithAi.ts` asks Gemini for a second look. It can raise a warning by one level but never lower one.

To improve a rule, first add a made-up example to `testMessages.ts`, then change the rule until `npm test` passes. SafeSaathi does not store messages. Before one goes to Gemini, `maskPrivateDetails.ts` hides numbers, IDs and link details. Names are not hidden, and Google may use free-plan data to improve its products.

## Screenshots

Tesseract.js reads English, Telugu and Hindi text inside the browser, so the picture is never uploaded. `npm run dev` and `npm run build` copy its files to `public/ocr`. Reading isn't perfect, so people can correct the text before checking it.

## Roadmap

1. Chat screen with sample replies
2. Scam rules with tests
3. AI explanations and second check (AI never lowers a warning)
4. Screenshot reading
5. Family alerts with the parent's consent
6. Hosting and a WhatsApp trial
