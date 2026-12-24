# SafeSaathi

A scam message checker for parents, in English, Telugu and Hindi. Paste a suspicious message and get a plain answer: scam, suspicious, or no scam signs found, with the reasons and what to do next.

**Status: step 2 of 6.** Messages are checked by hand-written rules. They can miss scams or flag honest messages, so treat a result as advice, not proof.

## Run it

```bash
npm install
npm run dev
```

Run the rule tests with `npm test`.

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

To improve a rule, first add a made-up example to `testMessages.ts`, then change the rule until `npm test` passes. Messages are not stored.

## Roadmap

1. Chat screen with sample replies
2. Scam rules with tests
3. AI-written explanations (AI never decides the verdict)
4. Screenshot reading
5. Family alerts with the parent's consent
6. Hosting and a WhatsApp trial
