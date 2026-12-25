import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const locales = ["en", "tr", "az", "es", "id", "ms", "fil"];
const site = "https://yasmin-type.app";

test("locale pages expose reciprocal SEO metadata and structured data", async ({ page }) => {
  for (const locale of locales) {
    await page.goto(`/${locale}`);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${site}/${locale}`);
    await expect(page.locator('meta[name="description"]')).not.toHaveAttribute("content", "");
    for (const alternate of locales) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${alternate}"]`))
        .toHaveAttribute("href", `${site}/${alternate}`);
    }

    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", site);
    const data = await page.locator('script[type="application/ld+json"]').first().textContent();
    const graph = JSON.parse(data)["@graph"];
    expect(graph.find((item) => item["@type"] === "WebApplication").inLanguage).toEqual(locales);
    expect(graph.find((item) => item["@type"] === "FAQPage").mainEntity.length).toBeGreaterThan(0);
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
  }
});

test("dialogs are keyboard accessible and have no detectable accessibility violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await expect(page.getByRole("dialog", { name: "Welcome to YasminType" })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Let’s begin" }).click();
  await page.getByRole("button", { name: "Level 1", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Choose your level" });
  await expect(dialog).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button").last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button").first()).toBeFocused();
});

test("sitemap, robots, guide and install icons are reachable", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const locale of locales) expect(sitemap).toContain(`${site}/${locale}`);
  expect(sitemap).toContain(`${site}/typing-practice`);
  expect(await (await request.get("/robots.txt")).text()).toContain(`${site}/sitemap.xml`);
  const guide = await request.get("/typing-practice");
  expect(guide.ok()).toBeTruthy();
  const html = await guide.text();
  for (const locale of locales) expect(html).toContain(`href="/${locale}"`);
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  for (const size of [192, 512]) {
    const icon = manifest.icons.find((item) => item.sizes === `${size}x${size}`);
    const response = await request.get(icon.src);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()["content-type"]).toContain("image/png");
    const body = await response.body();
    expect(body.readUInt32BE(16)).toBe(size);
    expect(body.readUInt32BE(20)).toBe(size);
  }
});

test("practice, level picker focus, backup and language switching work", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Let’s begin" }).click();
  const levelButton = page.getByRole("button", { name: "Level 1", exact: true });
  await levelButton.click();
  await expect(page.getByRole("dialog", { name: "Choose your level" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(levelButton).toBeFocused();

  const text = await page.locator("#typing-target").textContent();
  await page.getByRole("textbox", { name: "Type the displayed lesson text" }).focus();
  await page.keyboard.type(text, { delay: 10 });
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("button", { name: /Continue to Level|Practice again/ }).first()).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Practice again" }).click();
  await page.getByRole("button", { name: "Export backup" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("yasmintype-progress.json");
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("yasmintype.progress.v1")).completedSessions)).toBe(1);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("yasmintype.progress.v1")).completedSessions)).toBe(0);
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator('input[type="file"]').setInputFiles(await download.path());
  await expect(page.getByText("Backup restored.")).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("yasmintype.progress.v1")).completedSessions)).toBe(1);

  await page.getByRole("link", { name: "TR - Türkçe" }).click();
  await expect(page).toHaveURL(/\/tr$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
});

test("mobile layout is usable without horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/es");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Vamos a empezar" }).click();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  for (const locale of locales) await expect(page.locator(`.language-switch a[href="/${locale}"]`)).toBeVisible();
});

for (const locale of ["id", "ms", "fil"]) {
  test(`${locale} practice saves independently after reload`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await page.locator(".welcome-dialog button").click();
    const text = await page.locator("#typing-target").textContent();
    await page.locator(".typing-capture").focus();
    await page.keyboard.type(text);
    await expect(page.getByRole("dialog")).toBeVisible();
    const key = `yasmintype.progress.${locale}.v1`;
    await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key))?.completedSessions, key)).toBe(1);
    await page.reload();
    await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key))?.completedSessions, key)).toBe(1);
  });
}

test("composition is counted once when a character is committed", async ({ page }) => {
  await page.goto("/fil");
  await page.locator(".welcome-dialog button").click();
  const input = page.locator(".typing-capture");
  await input.focus();
  await input.evaluate((element) => {
    element.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(element, "n");
    element.dispatchEvent(new InputEvent("input", { bubbles: true, data: "n", isComposing: true }));
  });
  await expect(page.locator(".target-char.correct, .target-char.incorrect")).toHaveCount(0);
  await input.evaluate((element) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(element, "ñ");
    element.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "ñ" }));
    element.dispatchEvent(new InputEvent("input", { bubbles: true, data: "ñ" }));
  });
  await expect(page.locator(".target-char.correct, .target-char.incorrect")).toHaveCount(1);
});

for (const locale of locales) {
  test(`${locale} practice page has no detectable accessibility violations in either theme`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await page.locator(".welcome-dialog button").click();
    for (const theme of ["light", "dark"]) {
      if (theme === "dark") {
        await page.locator(".theme-toggle").click();
        await page.waitForTimeout(250);
      }
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    }
  });
}
