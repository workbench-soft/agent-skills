import { beforeEach, describe, expect, it } from "vitest";
import { openPicker } from "./voice-steps.ts";

describe("Open voice search", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await page.locator("#voices-button").press("Enter");
    await page.locator("#voices-search").waitFor({ state: "visible" });
  });
  it("uses the visible label and receives keyboard focus", async ({ page }) => {
    const search = page.getByRole("searchbox", { name: "Find a voice", exact: true });
    expect(await search.count()).toBe(1);
    expect(await search.and(page.locator(":focus")).count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
