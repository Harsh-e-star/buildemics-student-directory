import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { empty, profileSchema, publicSnapshot, searchProfiles, slugFor } from "../lib/profile.ts";
import { samples } from "../lib/seed.ts";
import { extractPdf, generateProfile } from "../lib/generate.ts";

test("search combines skill, subject, grade and project text and puts researchers first", () => {
  assert.deepEqual(searchProfiles(samples, { q: "tree cover", skill: "GIS", grade: "10", subject: "Environmental Science" }).map(p => p.slug), ["ananya-sharma"]);
  const results = searchProfiles([...samples].reverse(), {});
  assert.equal(results.length, 9);
  assert.ok(results.slice(0, 3).every(p => p.verified));
  assert.ok(results.slice(3).every(p => !p.verified));
});
test("snapshot hides school and grade, strips extra fields, and masks common contact details", () => {
  const profile = { ...empty, name: "Avery", school: "Private school", grade: "9", about: "Private school. Contact me via student@example.org or 9876543210", links: ["https://example.org/student%40example.org", "https://example.org/project"], email: "hidden@example.org" };
  const publicView = publicSnapshot(profile, false, false);
  assert.equal(publicView.school, "");
  assert.equal(publicView.grade, "");
  assert.equal(publicView.about, "[school hidden]. Contact me via [redacted] or [redacted]");
  assert.deepEqual(publicView.links, ["https://example.org/project"]);
  assert.ok(!Object.hasOwn(publicView, "email"));
  assert.equal(publicSnapshot(profile, true, true).school, profile.school);
});
test("validated fields reject unsafe links and slug suffixes distinguish duplicate names", () => {
  for (const url of ["javascript:alert(1)", "https://user:secret@example.org", "http://example.org"]) {
    assert.equal(profileSchema.safeParse({ ...empty, links: [url] }).success, false);
  }
  assert.equal(slugFor("李", "abc123"), "student-abc123");
  assert.notEqual(slugFor("Avery Vale", "first"), slugFor("Avery Vale", "second"));
});
test("real PDF parser reads the fictional resume and rejects a spoofed PDF", async () => {
  const data = await readFile(new URL("../fixtures/fictional-resume.pdf", import.meta.url));
  assert.match(await extractPdf(new File([data], "resume.pdf", { type: "application/pdf" })), /Measuring shade/);
  await assert.rejects(extractPdf(new File(["fake"], "resume.pdf", { type: "application/pdf" })), /signature/);
});
test("AI response validation removes unsupported identity fields and links", async t => {
  const fakeFetch = t.mock.method(globalThis, "fetch", async (_url, options) => {
    assert.doesNotMatch(options.body, /student@example.org/);
    return Response.json({ choices: [{ message: { content: JSON.stringify({
      ...empty, name: "Avery", school: "Unsupported school", links: ["https://example.org/invented", "https://example.org/project"],
    }) } }] });
  });
  const result = await generateProfile("Avery, student@example.org, https://example.org/project");
  assert.equal(result.name, "Avery");
  assert.equal(result.school, "");
  assert.deepEqual(result.links, ["https://example.org/project"]);
  assert.equal(fakeFetch.mock.callCount(), 1);
});
