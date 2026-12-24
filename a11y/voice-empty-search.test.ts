import type { Page } from "playwright";
import { beforeEach, describe, expect, it } from "vitest";
import { openPicker } from "./voice-steps.ts";

async function searchMissingVoice(page: Page) {
  await page.locator("#voices-button").press("Enter");
  await page.getByRole("searchbox").fill("unmatched voice");
}

describe("Empty voice search", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await searchMissingVoice(page);
  });
  it("announces no matches and keeps focus in the search", async ({ page }) => {
    const status = page.locator("#voices-empty");
    expect(await status.getAttribute("role")).toBe("status");
    expect(await status.textContent()).toBe("No voice matches this search.");
    expect(await page.locator("#voices-search:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Clear an empty voice search", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await searchMissingVoice(page);
    await page.getByRole("searchbox").fill("");
  });
  it("clears the status and lists every voice", async ({ page }) => {
    expect(await page.locator("#voices-empty").textContent()).toBe("");
    expect(await page.locator("input[data-id]").count()).toBe(5);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Repeat an empty voice search", () => {
  let original: Awaited<ReturnType<Page["waitForSelector"]>>;
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await searchMissingVoice(page);
    original = await page.waitForSelector("#voices-empty");
    await page.getByRole("searchbox").fill("");
    await page.getByRole("searchbox").fill("unmatched voice");
  });
  it("announces again in the same status region without moving focus", async ({ page }) => {
    expect(await page.locator("#voices-empty").textContent()).toBe("No voice matches this search.");
    await page.waitForFunction(
      (node) => node === document.querySelector("#voices-empty"),
      original,
    );
    expect(await page.locator("#voices-search:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
