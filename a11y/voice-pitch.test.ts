import { beforeEach, describe, expect, it } from "vitest";
import { openPicker } from "./voice-steps.ts";

describe("Increase pitch", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await page.locator("#pitch").press("ArrowRight");
  });
  it("keeps the name and exposes the positive value", async ({ page }) => {
    const slider = page.getByRole("slider", { name: "Pitch", exact: true });
    expect(await slider.count()).toBe(1);
    expect(await slider.inputValue()).toBe("5");
    expect(await slider.getAttribute("aria-valuetext")).toBe("+5 Hz");
    expect(await page.locator("#pitch-value").textContent()).toBe("+5 Hz");
    expect(await page.locator("#pitch:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Decrease pitch", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await page.locator("#pitch").press("ArrowLeft");
  });
  it("keeps the name and exposes the negative value", async ({ page }) => {
    const slider = page.getByRole("slider", { name: "Pitch", exact: true });
    expect(await slider.count()).toBe(1);
    expect(await slider.inputValue()).toBe("-5");
    expect(await slider.getAttribute("aria-valuetext")).toBe("-5 Hz");
    expect(await page.locator("#pitch-value").textContent()).toBe("-5 Hz");
    expect(await page.locator("#pitch:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
