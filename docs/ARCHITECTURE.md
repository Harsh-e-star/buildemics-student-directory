# Architecture and interview notes

**Stack.** Next.js App Router renders the public directory and profile pages on the server. It also handles authenticated mutations through Server Actions. React manages the workspace forms, and CSS uses Buildemics colour tokens and self-hosted Inter. Supabase supplies Auth and Postgres through its HTTPS APIs. This keeps the deployment on one Node.js app with a managed database and avoids maintaining a separate ORM or database connection pool.

**Identity and ownership.** The Supabase proxy refreshes cookie-backed sessions. Protected pages and actions call `getUser()` and use the returned ID to scope profile queries. Postgres grants the table only to the server-side service role. The service role requires careful action-level authorization because it can bypass RLS.

**Draft and publication.** Each account has a private draft plus an optional public snapshot. Saving or regenerating a draft cannot change an existing public profile. Publish validates the saved draft and consent, builds a narrow snapshot with approved school and grade settings, and writes it with a stable slug. Withdrawing consent clears the snapshot in the same update. Optimistic revisions prevent stale tabs and slow generation requests from overwriting newer changes. The database constrains publication to rows with consent. A privileged operator controls the researcher flag.

**PDF and AI.** The app validates the PDF name, MIME type, size and signature before extracting selectable text in memory using pdf-parse. It bounds the page count and source length. Project notes are supported independently. Groq receives a schema and an instruction to treat the input as evidence. Zod checks the response, and the app discards identity fields and links it cannot match to the source. The student can correct the output before approving publication. Narrative content still needs human review.

**Search and indexing.** Keyword search combines case-insensitive text matching with skill, grade, subject and researcher filters over public snapshots. Verified entries sort first. Public HTML, canonical metadata, Person JSON-LD and the discovery endpoints use the same visibility rule. The assignment implementation reads up to 1,000 published rows for browse and indexing. A larger directory would move search into Postgres and paginate the directory and sitemaps.

**One more week.** Add a verification and moderation workflow, test authorization and withdrawal during concurrent requests against a staging database, and evaluate generation against a set of messy fictional resumes.
