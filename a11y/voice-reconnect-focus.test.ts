import type { Page } from "playwright";
import { beforeEach, describe, expect, it } from "vitest";
import type { Services } from "./browser.ts";
import { openPicker, startPlayback } from "./voice-steps.ts";

async function reconnectWithFocus(page: Page, api: Services, focus: string) {
  api.disconnect();
  await page.locator("#recheck").waitFor({ state: "visible" });
  await page.locator(focus).focus();
  api.reconnect();
  await page.locator("#recheck").waitFor({ state: "hidden" });
}

describe("Reconnect while idle", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await page.locator("#play:enabled").waitFor();
    await reconnectWithFocus(page, api, "#recheck");
  });
  it("moves focus from the status check to Play", async ({ page }) => {
    expect(await page.locator("#play:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Reconnect while playing", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await startPlayback(page);
    await reconnectWithFocus(page, api, "#recheck");
  });
  it("moves focus from the status check to Stop", async ({ page }) => {
    expect(await page.locator("#stop:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Reconnect while adjusting pitch", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await page.locator("#play:enabled").waitFor();
    await reconnectWithFocus(page, api, "#pitch");
  });
  it("keeps focus on the pitch", async ({ page }) => {
    expect(await page.locator("#pitch:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
