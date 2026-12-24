# SafeSaathi

A scam message checker for parents, in English, Telugu and Hindi. Paste a suspicious message and get a plain answer: scam, suspicious, or no scam signs found, with the reasons and what to do next.

**Status: step 6 of 7.** Messages are checked by hand-written rules, with an optional second look by AI. Both can miss scams or flag honest messages, so treat a result as advice, not proof.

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
| `src/components/welcome` | Welcome page |
| `src/components/check` | Page to check a message, and its answer |
| `src/components/help` | What to do after paying a scammer |
| `src/components/layout`, `ui` | Header, footer and shared parts |
| `src/services` | Calls from the screen to the API |
| `src/app/api/check` | API that receives a message |
| `src/lib/checker` | Decides the verdict |
| `src/components/family` | Family alerts and invite pages |
| `src/app/api/family` | API for sign-in, invites and alerts |
| `src/components/privacy` | Privacy page. Update it when what we store changes |
| `supabase` | Database tables, access rules and account deletion |
| `src/i18n` | All wording and example messages, one file per language |

## How a message is checked

1. `normalize.ts` makes different spellings and typing tricks look the same.
2. `signals.ts` finds signs such as "asks for an OTP" or "threatens arrest".
3. `rules.ts` decides which combinations mean scam or suspicious.
4. `checkMessage.ts` picks the strongest result.
5. `checkWithAi.ts` asks Gemini for a second look. It can raise a warning by one level but never lower one.

To improve a rule, first add a made-up example to `testMessages.ts`, then change the rule until `npm test` passes. SafeSaathi does not store messages or screenshots. Before one goes to Gemini, `maskPrivateDetails.ts` hides numbers, IDs and link details. Names are not hidden, and Google may use free-plan data to improve its products.

## Screenshots

Tesseract.js reads English, Telugu and Hindi text inside the browser, so the picture is never uploaded. `npm run dev` and `npm run build` copy its files to `public/ocr`. Reading isn't perfect, so people can correct the text before checking it.

## Family alerts

A son or daughter signs in with an email link and sends an invite. The parent sees who it is from, agrees, and needs no account: a secret cookie on that device proves who they are. When a message checked there looks risky, an alert appears on the son's or daughter's page. Either person can end it.

Only the result, scam type and time are stored with each alert. Row Level Security lets each person read only their own family's rows, and `database.test.ts` checks this on a real Postgres.

To turn it on:

1. Create a free [Supabase](https://supabase.com) project. In **SQL Editor**, run `supabase/family_alerts.sql` once, then `supabase/delete_account.sql` once.
2. In **Authentication > URL Configuration**, add `http://localhost:3000/auth/callback` to the redirect URLs. Use the port your app runs on.
3. Copy the project URL and publishable key into `.env.local` and restart.

Supabase's built-in email sends only to members of your Supabase organization, about 2 emails an hour. Real users need your own email (SMTP) service.

## Roadmap

1. First screen with sample replies
2. Scam rules with tests
3. AI explanations and second check (AI never lowers a warning)
4. Screenshot reading
5. Family alerts with the parent's consent
6. New design, hosting and phone notifications
7. A WhatsApp trial
