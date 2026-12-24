import { beforeEach, describe, expect, it } from "vitest";
import { openPicker } from "./voice-steps.ts";

describe("Read earlier playback events", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    for (let index = 1; index <= 25; index++) {
      api.send({ type: "line", text: `Event ${index}` });
    }
    const last = page.locator("#log li").last();
    await last.filter({ hasText: "Event 25" }).waitFor({ state: "attached" });
    await page.waitForFunction(() => {
      const log = document.querySelector("#log");
      return log && log.scrollHeight > log.clientHeight && log.scrollTop > 0;
    });
    await page.locator("#log").press("Home");
    await page.waitForFunction(() => document.querySelector("#log")?.scrollTop === 0);
    api.send({ type: "line", text: "Event 26" });
    await last.filter({ hasText: "Event 26" }).waitFor({ state: "attached" });
  });
  it("does not jump to the new event", async ({ page }) => {
    await page.waitForFunction(() => document.querySelector("#log")?.scrollTop === 0);
    expect(await page.locator("#log").getAttribute("tabindex")).toBe("0");
    expect(await page.locator("#log:focus").count()).toBe(1);
  });
  it("outlines the focused log", async ({ page }) => {
    await page.waitForFunction(() => {
      const log = document.querySelector("#log");
      return log && getComputedStyle(log).outlineStyle === "solid";
    });
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
