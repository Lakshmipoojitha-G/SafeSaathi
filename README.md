# SafeSaathi

A scam message checker for parents, in English, Telugu and Hindi. Paste a suspicious message and get a plain answer: scam, suspicious, or no scam signs found, with the reasons and what to do next.

**Status: step 1 of 6.** The chat screen works, but only the example messages get a (sample) verdict. Do not rely on it for real messages yet.

## Run it

```bash
npm install
npm run dev
```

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

## Roadmap

1. Chat screen with sample replies
2. Scam rules with tests
3. AI-written explanations (AI never decides the verdict)
4. Screenshot reading
5. Family alerts with the parent's consent
6. Hosting and a WhatsApp trial
