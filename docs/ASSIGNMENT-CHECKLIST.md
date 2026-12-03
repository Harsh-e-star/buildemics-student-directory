# Assignment checklist

| Requirement | Status | Evidence |
| --- | --- | --- |
| Public directory, cards, filters and stable links | Implemented and locally verified | Chromium directory scenario and search unit test. |
| Responsive Buildemics colours and Inter | Implemented and locally verified | Chromium at 375, 768, 1024 and 1440 px. |
| Nine labeled fictional profiles | Implemented and locally verified | Seed module and directory test. |
| Featured researchers first | Implemented and locally verified with samples | Ordering unit test and public UI. Operator SQL flag for student records awaits configured Supabase verification. |
| Public SSR profiles, Person JSON-LD, sitemap, robots.txt and llms.txt | Implemented and locally verified | Public HTTP and Chromium checks. External indexing remains unverified. |
| Copy link and per-profile OG image | Implemented | OG image verified by HTTP. Clipboard requires an environment that grants browser clipboard access. |
| Signup, login, session persistence and dashboard | Implemented, external verification pending | Supabase integration requires a project and a confirmed test account. Anonymous dashboard redirect passed locally. |
| Explicit consent, private editing, preview, publishing and withdrawal | Implemented, external verification pending | Embedded Postgres constraints and a passing Playwright workflow against simulated services. |
| Resume input and project notes | Implemented | Real PDF extraction passed in unit tests and in the fixture-backed browser workflow. |
| Real AI and editable output | Implemented, live provider verification pending | Groq HTTP integration and schema tests using a fake response. |
| School and grade privacy | Implemented, local serializer verified | Unit tests and the fixture-backed browser workflow cover school exclusion and withdrawal. |
| Semantic search, OCR, project attachments, admin UI | Out of scope for the MVP | Browse uses keyword search. Text PDFs and project notes are supported; operator SQL sets researcher flags. |
| Production build | Implemented and locally verified | Next.js production build. |
| Public deployment, live URL, GitHub URL, recorded demo | Pending external setup | See deployment instructions and demo script. |
