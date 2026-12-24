import type { Page } from "playwright";
import { beforeEach, describe, expect, it } from "vitest";
import type { Services } from "./browser.ts";
import { openPicker, visitPicker, voicesLoaded } from "./voice-steps.ts";

async function recoverVoices(page: Page, api: Services) {
  api.errors.add("/api/voices");
  await openPicker(page, api);
  await page.locator("#log").filter({ hasText: "Could not list the voices:" }).waitFor();
  api.errors.delete("/api/voices");
  await page.getByRole("button", { name: "Retry loading voices", exact: true }).click();
  await voicesLoaded(page);
}

describe("Open an empty voice list", () => {
  beforeEach(async ({ page, api }) => {
    api.setVoices([]);
    await openPicker(page, api);
    await page.locator("#voices-button").click();
  });
  it("lists no voice and disables Play", async ({ page }) => {
    expect(await page.locator("#voices-summary").textContent()).toBe("All 0 voices");
    expect(await page.locator("#play").isDisabled()).toBe(true);
    expect(await page.locator("input[type=checkbox][data-id]").count()).toBe(0);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Wait for the voices", () => {
  beforeEach(async ({ page, api }) => {
    api.holdList();
    await visitPicker(page, api);
  });
  it("says the voices are loading", async ({ page }) => {
    expect(await page.locator("#voices-summary").textContent()).toBe("Loading…");
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Fail to load the voices", () => {
  beforeEach(async ({ page, api }) => {
    api.errors.add("/api/voices");
    await openPicker(page, api);
    await page.locator("#log").filter({ hasText: "Could not list the voices:" }).waitFor();
  });
  it("disables Play", async ({ page }) => {
    expect(await page.locator("#play").isDisabled()).toBe(true);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Fail to start playback", () => {
  beforeEach(async ({ page, api }) => {
    await recoverVoices(page, api);
    api.errors.add("/api/play");
    await page.locator("#play").click();
    await page.locator("#log").filter({ hasText: "Could not play:" }).waitFor();
    await page.locator("#play:enabled").waitFor();
  });
  it("disables Stop", async ({ page }) => {
    expect(await page.locator("#stop").isDisabled()).toBe(true);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Fail to stop playback", () => {
  beforeEach(async ({ page, api }) => {
    await recoverVoices(page, api);
    await page.locator("#play").click();
    await page.locator("#stop:enabled").waitFor();
    api.errors.add("/api/stop");
    await page.locator("#stop").click();
    await page.locator("#log").filter({ hasText: "Could not stop:" }).waitFor();
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
