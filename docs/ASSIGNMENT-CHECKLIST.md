# Assignment checklist

| Requirement | Status | Evidence |
| --- | --- | --- |
| Public directory, cards, filters and stable links | Implemented and locally verified | Chromium directory scenario and search unit test. |
| Responsive Buildemics colours and Inter | Implemented and locally verified | Chromium at 375, 768, 1024 and 1440 px. |
| Nine labeled fictional profiles | Implemented and locally verified | Seed module and directory test. |
| Featured researchers first | Implemented and verified | Ordering unit test, public UI and the operator SQL flag on the live Supabase database. |
| Public SSR profiles, Person JSON-LD, sitemap, robots.txt and llms.txt | Implemented and locally verified | Public HTTP and Chromium checks. Verified on the live Render URL; search-engine indexing itself takes time and is outside our control. |
| Copy link and per-profile OG image | Implemented | OG image verified by HTTP. Clipboard requires an environment that grants browser clipboard access. |
| Signup, login, session persistence and dashboard | Implemented and verified live | Playwright flow against the deployed site with real Supabase Auth and a confirmed test account. |
| Explicit consent, private editing, preview, publishing and withdrawal | Implemented and verified live | Postgres constraints plus the Playwright workflow passing on the deployed site. |
| Resume input and project notes | Implemented | Real PDF extraction passed in unit tests and in the fixture-backed browser workflow. |
| Real AI and editable output | Implemented and verified live | Groq structured outputs (`json_schema`), defaults for omitted fields, one retry on rate limits; live smoke test and deployed Playwright flow pass. |
| School and grade privacy | Implemented, local serializer verified | Unit tests and the fixture-backed browser workflow cover school exclusion and withdrawal. |
| Semantic search, OCR, project attachments, admin UI | Out of scope for the MVP | Browse uses keyword search. Text PDFs and project notes are supported; operator SQL sets researcher flags. |
| Production build | Implemented and locally verified | Next.js production build. |
| Public deployment, live URL, GitHub URL | Done | https://buildemics-student-directory-tab3.onrender.com · https://github.com/Harsh-e-star/buildemics-student-directory |
| Recorded demo | Pending | See the demo script in SUBMISSION.md. |
