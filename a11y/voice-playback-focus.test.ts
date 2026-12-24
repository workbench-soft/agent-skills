import { beforeEach, describe, expect, it } from "vitest";
import { openPicker, startPlayback } from "./voice-steps.ts";

describe("Start playback", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await startPlayback(page);
  });
  it("moves focus from Play to the voice picker", async ({ page }) => {
    expect(await page.locator("#voices-button:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Stop playback", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await startPlayback(page);
    await page.locator("#stop").press("Enter");
    await page.locator("#play:enabled").waitFor();
  });
  it("moves focus from Stop to the voice picker", async ({ page }) => {
    expect(await page.locator("#voices-button:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Complete playback", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await startPlayback(page);
    await page.locator("#stop").focus();
    api.send({ type: "done" });
    await page.locator("#play:enabled").waitFor();
  });
  it("moves focus from Stop to Play", async ({ page }) => {
    expect(await page.locator("#play:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Complete playback while adjusting pitch", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await startPlayback(page);
    await page.locator("#pitch").focus();
    api.send({ type: "done" });
    await page.locator("#play:enabled").waitFor();
  });
  it("keeps focus on the pitch", async ({ page }) => {
    expect(await page.locator("#pitch:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
