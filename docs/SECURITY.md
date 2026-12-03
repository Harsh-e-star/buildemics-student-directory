# Security and privacy

| Boundary | Control |
| --- | --- |
| Authentication | Supabase Auth session validation on protected pages and every write. |
| Ownership | All student operations use the authenticated account ID. The table has RLS enabled and grants no direct client access. |
| Publication | An explicit opt-in, a saved draft, a review checkbox and a separate publish action. The first three do not publish on their own. |
| Researcher status | Set by an operator with database access. Student actions accept a fixed set of commands and fields. |
| Document handling | PDFs are validated and parsed transiently. No file bucket or original upload URL is created. |
| Provider handling | The separate AI checkbox confirms that extracted text will go to Groq. Common email and phone patterns are redacted before sending and in public text. |
| Output | Zod bounds profile fields. External links require HTTPS and are rendered as user content. The server does not retrieve user links. |
| Discovery | Directory, profile, sitemap, AI index and Open Graph images read only published snapshots. Public pages use dynamic rendering and prevent shared caching. |
| Concurrency | Per-owner revision checks guard writes. Database constraints prevent consent-off rows from containing a published snapshot. AI requests have a one-minute per-account cooldown. |

Use fictional data for evaluation. Text redaction is heuristic and can miss contact details embedded in free-form descriptions or URLs. Students should review all visible fields and links. Withdrawal stops new responses from the app, while crawlers and people may retain earlier copies. This demo does not include OCR, abuse reporting, site-wide rate limits, guardian authorization, or moderation. A public rollout involving minors requires a privacy and safety review and an age-appropriate consent process.
