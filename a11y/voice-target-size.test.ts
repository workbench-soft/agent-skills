import { beforeEach, describe, expect, it } from "vitest";
import { openPicker } from "./voice-steps.ts";

describe("Reach the pitch and the voice search by touch", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await page.locator("#voices-button").click();
    await page.locator("#voices-search").waitFor({ state: "visible" });
  });
  it.for(["#pitch", "#voices-search"])("%s is at least 44 px high", async (id, { page }) => {
    const box = await page.locator(id).boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
