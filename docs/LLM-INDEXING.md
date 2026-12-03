# LLM and search discovery

Each public student has a stable URL with a server-rendered heading, body HTML, canonical URL, Person JSON-LD and a share image. The JSON-LD includes approved interests and skills, and includes school affiliation only when the student chooses to display it. The directory links directly to each listed profile using ordinary HTML links.

The dynamic sitemap and plain-text AI index list eligible public profiles. Robots rules allow public crawling and point to the sitemap. Dashboard and auth routes have noindex metadata, and account data is protected by authentication independently of crawler rules.

```sh
curl -fsS "$SITE_URL/students/ananya-sharma"
curl -fsS "$SITE_URL/sitemap.xml"
curl -fsS "$SITE_URL/llms.txt"
curl -fsS "$SITE_URL/robots.txt"
```

Check the raw profile HTML for the canonical URL, profile copy and the Person script. Publish a fictional test profile and check that the two discovery indexes contain its URL. Withdraw consent and confirm the profile and image return 404 and the indexes exclude it. The AI index is a discovery aid. Inclusion and citation by external assistants or search engines depend on their crawlers and indexing policies.
