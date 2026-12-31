# QueryMate: Text-to-SQL Data Analyst

Ask a question in plain English (or Tanglish) and get the SQL, a result table, a chart and a short insight.

**Live demo:** added after deployment (use **Try demo**, no sign up needed)

## Features
- English to SQL, retried up to 3 times using the database error
- Auto bar or line chart, 2-line insight, clarifying and follow-up questions
- History, favourites, CSV download, schema explorer, voice input
- Login with email, Google or demo; private CSV upload; rate limit; answer feedback

## Architecture
```mermaid
flowchart LR
  U[Browser] --> P[Next.js proxy: login check]
  P --> A["/api/ask"]
  A --> L[Rate limit]
  A --> G[Gemini API]
  G --> S[SQL guard]
  S --> R[(Neon Postgres: read-only user)]
  R -- error --> G
  R --> U
  U --> I["/api/insight"] --> G
```

## Safety layers
1. The AI's queries run with a database user that can only read the demo tables.
2. Only a single `SELECT` / `WITH` statement is allowed; risky words are blocked.
3. Read-only transaction, row limit (100) and a query timeout.
4. User accounts, uploads and feedback live in a separate schema that the AI user cannot access.
5. An uploaded CSV becomes a temporary table that exists only for that one query.

## Evaluation
The eval compares query **results**, not SQL text. Unsafe and unrelated questions must be refused, vague ones must get a clarifying question.

| Set | Change | Score |
|---|---|---|
| 30 questions | first run | 29/30 (97%) |
| 30 questions | return months as `YYYY-MM` | 30/30 (100%) |
| 42 questions | added 12 harder ones | 40/42 (95%) |
| 42 questions | data date range in schema, stricter clarify rule | 41/42 (98%) |

What failed and what I did:
- "march month la evlo sales aachu?": the model assumed 2024. Fixed by sending the data's date range with the schema.
- "Show me the best customers": the model ranks by sales instead of asking what "best" means. **Still failing.**

Prompt changes were made after seeing these failures, so the score on new questions may be lower.

## Run locally
Needs Node 22+, a free Neon database and a Gemini API key.
```bash
npm install
cp .env.example .env.local   # add DATABASE_URL and GEMINI_API_KEY
npm run db:seed
npm run db:readonly
npm run db:users
npm run dev
```
Google login also needs `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.

Tests: `npm test`. Eval (dev server running): `npm run eval -- "what changed"`.

## Limitations
- Small demo database (4 tables); a large schema would need table selection first.
- History and favourites are stored in the browser only.
- Email sign up does not verify the address.
- The app can make mistakes, so the SQL is always shown for checking.

## Stack
Next.js, TypeScript, Tailwind, Neon Postgres, Gemini API, Auth.js, Recharts, Vercel
