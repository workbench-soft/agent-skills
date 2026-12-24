import { beforeEach, describe, expect, it } from "vitest";
import { openPicker, voicesLoaded } from "./voice-steps.ts";

describe("Recover voice loading", () => {
  beforeEach(async ({ page, api }) => {
    api.errors.add("/api/voices");
    await openPicker(page, api);
    await page.locator("#retry-list").waitFor({ state: "visible" });
    api.errors.delete("/api/voices");
    await page.locator("#retry-list").press("Enter");
    await voicesLoaded(page);
  });
  it("returns keyboard focus to the voice picker", async ({ page }) => {
    expect(await page.locator("#voices-button:focus").count()).toBe(1);
  });
  it("hides the retry button and enables Play", async ({ page }) => {
    expect(await page.locator("#retry-list").isVisible()).toBe(false);
    expect(await page.locator("#play").isEnabled()).toBe(true);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Retry still fails", () => {
  beforeEach(async ({ page, api }) => {
    api.errors.add("/api/voices");
    await openPicker(page, api);
    await page.locator("#retry-list").waitFor({ state: "visible" });
    await page.locator("#retry-list").press("Enter");
    await voicesLoaded(page);
  });
  it("keeps keyboard focus at the voice picker", async ({ page }) => {
    expect(await page.locator("#voices-button:focus").count()).toBe(1);
  });
  it("keeps the retry button and disables Play", async ({ page }) => {
    expect(await page.locator("#retry-list").isVisible()).toBe(true);
    expect(await page.locator("#play").isEnabled()).toBe(false);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
