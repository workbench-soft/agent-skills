import { beforeEach, describe, expect, it } from "vitest";
import { openPicker } from "./voice-steps.ts";

describe("Receive playback events", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    // Focus first: a focus in the short window would scroll the page.
    await page.locator("#pitch").focus();
    await page.setViewportSize({ width: 390, height: 320 });
    await page.waitForFunction(
      () => window.scrollY === 0 && document.documentElement.scrollHeight > window.innerHeight,
    );
    for (let index = 1; index <= 25; index++) {
      api.send({ type: "line", text: `Event ${index}` });
    }
    const last = page.locator("#log li").last();
    await last.filter({ hasText: "Event 25" }).waitFor({ state: "attached" });
  });
  it("follows the log without moving the page or focus", async ({ page }) => {
    await page.waitForFunction(() => window.scrollY === 0);
    expect(await page.locator("#pitch:focus").count()).toBe(1);
    await page.waitForFunction(() => {
      const log = document.querySelector("#log");
      return log && log.scrollHeight - log.clientHeight - log.scrollTop <= 1;
    });
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
