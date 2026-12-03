import { expect, test } from "@playwright/test";
import { randomBytes } from "node:crypto";

const email = process.env.E2E_STUDENT_EMAIL;
const password = process.env.E2E_STUDENT_PASSWORD;
test("student generates, reviews, publishes and withdraws a fictional profile", async ({ page, request }) => {
  test.skip(!email || !password, "Set E2E_STUDENT_EMAIL and E2E_STUDENT_PASSWORD for a dedicated fictional test account.");
  const marker = `Avery Demo ${randomBytes(4).toString("hex")}`;
  await page.goto("/login");
  await page.getByLabel("Email").fill(email!);
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.getByRole("button", { name: /^Consent/ }).click();
  await page.getByLabel("Show my profile").uncheck();
  await page.getByRole("button", { name: "Save consent" }).click();
  await expect(page.getByRole("status")).toHaveText(/Consent withdrawn/);
  await page.getByRole("button", { name: "Sources & AI" }).click();
  await page.getByLabel("Choose or drop a PDF resume").setInputFiles("fixtures/fictional-resume.pdf");
  await page.getByLabel("I agree to send").check();
  await page.getByRole("button", { name: "Generate private draft" }).click();
  await expect(page.getByRole("status")).toHaveText(/Draft generated/, { timeout: 60_000 });
  await page.getByRole("button", { name: /^Edit draft/ }).click();
  await page.getByLabel("Display name").fill(marker);
  await page.getByLabel("Headline").fill("Measuring shade in public spaces");
  await page.getByLabel("School").fill("Hidden fictional school");
  await page.getByRole("button", { name: "Save private draft" }).click();
  await expect(page.getByRole("status")).toHaveText("Private draft saved.");
  await page.getByRole("button", { name: /^Preview & publish/ }).click();
  await expect(page.getByRole("button", { name: "Publish profile" })).toBeDisabled();
  expect(await (await request.get("/llms.txt")).text()).not.toContain(marker);
  await page.getByRole("button", { name: /^Consent/ }).click();
  await page.getByLabel("Show my profile").check();
  await page.getByRole("button", { name: "Save consent" }).click();
  await expect(page.getByRole("status")).toHaveText(/Consent saved/);
  await page.getByRole("button", { name: /^Preview & publish/ }).click();
  await page.getByLabel("I reviewed this public profile").check();
  await page.getByRole("button", { name: "Publish profile" }).click();
  await expect(page.getByRole("status")).toHaveText("Profile published.");
  const path = await page.getByRole("link", { name: "Open public profile" }).getAttribute("href");
  try {
    const profile = await request.get(path!);
    expect(profile.ok()).toBeTruthy();
    const html = await profile.text();
    expect(html).toContain(marker);
    expect(html).not.toContain("Hidden fictional school");
    const listing = await request.get(`/?q=${encodeURIComponent(marker)}`);
    expect(await listing.text()).toContain(marker);
    for (const endpoint of ["/sitemap.xml", "/llms.txt"]) expect(await (await request.get(endpoint)).text()).toContain(path);
  } finally {
    await page.getByRole("button", { name: /^Consent/ }).click();
    await page.getByLabel("Show my profile").uncheck();
    await page.getByRole("button", { name: "Save consent" }).click();
    await expect(page.getByRole("status")).toHaveText(/Consent withdrawn/);
  }
  expect((await request.get(path!)).status()).toBe(404);
  expect((await request.get(`${path}/opengraph-image`)).status()).toBe(404);
  for (const endpoint of ["/sitemap.xml", "/llms.txt"]) expect(await (await request.get(endpoint)).text()).not.toContain(path);
});
