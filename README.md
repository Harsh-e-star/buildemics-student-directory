# Buildemics Student Directory

A searchable public directory of student research and projects. Students can generate and edit a private portfolio from a PDF or project notes, then choose what to publish. The directory includes nine labeled fictional profiles.

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The sample directory runs without credentials. Student accounts and persistence require Supabase. AI generation requires Groq.

1. Create a Supabase project and run `supabase/schema.sql` in its SQL Editor.
2. In `.env.local`, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the project's connection settings. Set `SUPABASE_SERVICE_ROLE_KEY` to a server-only service-role credential. Keep `.env.local` outside version control.
3. Enable email/password signup. Set the Auth Site URL and allowed redirect URLs to the actual app origin. If email confirmation is enabled, set the signup template link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}`; use a configured SMTP provider for evaluator signup, or provision a dedicated confirmed evaluator account in Supabase and share access privately.
4. Set `GROQ_API_KEY`. The default model is `openai/gpt-oss-20b`. Set `GROQ_MODEL` to change it to a Groq model that supports JSON Object Mode.
5. Set `SITE_URL` to your app origin. Locally the default is `http://localhost:3000`.

Use [the fictional PDF resume](fixtures/fictional-resume.pdf) to try generation. A PDF is optional if you provide project notes.

## Development checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run smoke:groq
```

The authenticated browser scenario requires `E2E_STUDENT_EMAIL` and `E2E_STUDENT_PASSWORD` for a dedicated confirmed fictional account and a configured Groq key. It edits the test account’s draft and withdraws its publication. Set `E2E_BASE_URL` to run it against a deployed instance. The Groq smoke test makes a real provider call with fictional data.

## Deploy to Vercel

1. Push the source to a GitHub repository accessible to the evaluator. Confirm that no secrets are staged.
2. Import it in Vercel as a Next.js project with Node.js 24. Use the default install and build commands.
3. Add the two public Supabase variables and the server-only Supabase and Groq credentials from `.env.example` to the Production environment. Set `SITE_URL` to the final HTTPS origin, or let Vercel supply the production project URL.
4. Deploy with anonymous Production access enabled. Update Supabase Auth Site URL, confirmation template and redirect allowlist to match the final origin. Rebuild after changing build-time variables.
5. Run the browser tests against the public URL, then use the demo script to record the full flow with a fictional account.

## Researcher verification

After independently confirming programme completion, an operator with SQL access can update a specific student by their Supabase Auth user ID.

```sql
update public.student_profiles
set verified = true
where owner = '<confirmed-auth-user-id>';
```

User actions cannot modify the verification flag.

## Implementation notes

- [Architecture and interview notes](docs/ARCHITECTURE.md)
- [Security and privacy](docs/SECURITY.md)
- [LLM indexing](docs/LLM-INDEXING.md)
- [Assignment coverage](docs/ASSIGNMENT-CHECKLIST.md)
- [Demo script and submission draft](docs/SUBMISSION.md)
