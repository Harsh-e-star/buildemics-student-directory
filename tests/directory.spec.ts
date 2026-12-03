import { expect, test } from "@playwright/test";

test("anonymous users can search and read public profiles and discovery files", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Young minds. Real research." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Featured researchers" })).toBeVisible();
  await page.getByRole("searchbox").fill("tree cover");
  await page.getByRole("combobox", { name: "All grades" }).selectOption("10");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("1 profile found")).toBeVisible();
  await page.getByRole("link", { name: "View Ananya Sharma's profile" }).click();
  await expect(page.getByRole("heading", { name: "Ananya Sharma" })).toBeVisible();
  const html = await (await request.get("/students/ananya-sharma")).text();
  expect(html).toContain('"@type":"Person"');
  expect(html).toContain("Mapped how tree cover");
  for (const endpoint of ["/sitemap.xml", "/llms.txt"]) {
    const result = await request.get(endpoint);
    expect(result.ok()).toBeTruthy();
    expect(await result.text()).toContain("/students/ananya-sharma");
  }
  const og = await request.get("/students/ananya-sharma/opengraph-image");
  expect(og.ok()).toBeTruthy();
  expect(og.headers()["content-type"]).toContain("image/png");
  expect((await request.get("/students/missing-profile")).status()).toBe(404);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  expect(errors).toEqual([]);
});

test("directory, filters and public profiles fit four viewport sizes", async ({ page }) => {
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/students/ananya-sharma"]) {
      await page.goto(path);
      await expect(page.getByRole("main")).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      expect(overflow, `${path} at ${width}px`).toBeFalsy();
    }
  }
});
