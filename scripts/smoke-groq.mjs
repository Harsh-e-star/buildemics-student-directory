import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extractPdf, generateProfile } from "../lib/generate.ts";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (!process.env.GROQ_API_KEY) {
  console.error("Set GROQ_API_KEY in .env.local before running the live smoke test.");
  process.exit(1);
}
const pdf = await readFile(new URL("../fixtures/fictional-resume.pdf", import.meta.url));
const source = await extractPdf(new File([pdf], "resume.pdf", { type: "application/pdf" }));
const profile = await generateProfile(source);
assert.equal(profile.name, "Avery Vale");
assert.ok(profile.headline && profile.skills.length && (profile.projects.length || profile.research.length));
console.log("Groq generated a validated fictional profile from the sample PDF.");
