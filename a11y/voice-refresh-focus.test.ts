import type { Page } from "playwright";
import { beforeEach, describe, expect, it } from "vitest";
import type { Services } from "./browser.ts";
import { voices } from "./service-data.ts";
import { openPicker, voicesLoaded } from "./voice-steps.ts";

async function refreshWhileFocused(page: Page, api: Services, selector: string) {
  api.setVoices(voices.filter((voice) => voice.id !== "ru-RU-SvetlanaNeural"));
  api.holdList();
  await page.getByRole("button", { name: "English", exact: true }).press("Space");
  await page.locator("#voices-button").press("Enter");
  await page.locator(selector).focus();
  await page.locator(selector).and(page.locator(":focus")).waitFor();
  await page.locator('#voices-list[aria-busy="true"]').waitFor();
  api.releaseList();
  await voicesLoaded(page);
}

describe("Refresh with retained voice", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await refreshWhileFocused(page, api, 'input[data-id="en-US-AvaNeural"]');
  });
  it("keeps focus on the voice", async ({ page }) => {
    expect(await page.locator("#voices-summary").textContent()).toBe("All 4 voices");
    expect(await page.locator('input[data-id="en-US-AvaNeural"]:focus').count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Refresh with retained group", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await refreshWhileFocused(page, api, "fieldset:first-child legend input");
  });
  it("keeps focus on the group", async ({ page }) => {
    expect(await page.locator("#voices-summary").textContent()).toBe("All 4 voices");
    expect(await page.locator("fieldset:first-child legend input:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Refresh with removed voice", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await refreshWhileFocused(page, api, 'input[data-id="ru-RU-SvetlanaNeural"]');
  });
  it("moves focus to the search", async ({ page }) => {
    expect(await page.locator("#voices-summary").textContent()).toBe("All 4 voices");
    expect(await page.locator("#voices-search:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Refresh with pitch outside results", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await refreshWhileFocused(page, api, "#pitch");
  });
  it("keeps focus on the pitch", async ({ page }) => {
    expect(await page.locator("#voices-summary").textContent()).toBe("All 4 voices");
    expect(await page.locator("#pitch:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
