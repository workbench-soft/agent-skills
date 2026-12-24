import { beforeEach, describe, expect, it } from "vitest";
import { openPicker, playAva } from "./voice-steps.ts";

describe("Play the selected voice", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await playAva(page, api);
  });
  it("sends the voice and the pitch", async ({ api }) => {
    expect(api.calls.find((call) => call.path === "/api/play")?.body).toMatchObject({
      ids: ["en-US-AvaNeural"],
      pitch: 5,
    });
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Stop the playing voice", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await playAva(page, api);
    await page.locator("#stop").click();
    await page.locator("#log").filter({ hasText: "Stopped." }).waitFor();
  });
  it("disables Stop", async ({ page }) => {
    expect(await page.locator("#stop").isDisabled()).toBe(true);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Finish a second playback", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await playAva(page, api);
    await page.locator("#stop").click();
    await page.locator("#play").click();
    await page.locator("#stop:enabled").waitFor();
    api.send({ type: "done" });
    await page.locator("#play:enabled").waitFor();
  });
  it("sends each playback once and enables Play", async ({ page, api }) => {
    expect(api.calls.filter((call) => call.path === "/api/play").length).toBe(2);
    expect(await page.locator("#play").isEnabled()).toBe(true);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Lose the connection during playback", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await playAva(page, api);
    api.disconnect();
    await page.locator("#status").filter({ hasText: "unknown" }).waitFor();
  });
  it("offers a status check", async ({ page }) => {
    expect(await page.locator("#recheck").isVisible()).toBe(true);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Reconnect after playback ended unseen", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await playAva(page, api);
    api.disconnect();
    await page.locator("#status").filter({ hasText: "unknown" }).waitFor();
    api.finishSilently();
    api.reconnect();
    await page.locator("#play:enabled").waitFor();
  });
  it("disables Stop", async ({ page }) => {
    expect(await page.locator("#stop").isDisabled()).toBe(true);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
