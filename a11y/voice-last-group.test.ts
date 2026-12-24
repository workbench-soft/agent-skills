import type { Page } from "playwright";
import { beforeEach, describe, expect, it } from "vitest";
import { openPicker, voicesLoaded } from "./voice-steps.ts";

async function keepOnlyWomen(page: Page) {
  await page.getByRole("button", { name: "Men", exact: true }).press("Space");
  await voicesLoaded(page);
  await page.getByRole("button", { name: "Children", exact: true }).press("Space");
  await voicesLoaded(page);
  await page.getByRole("button", { name: "Women", exact: true }).focus();
}

describe("Last selected voice group", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await keepOnlyWomen(page);
  });
  it("announces the disabled action", async ({ page }) => {
    const women = page.getByRole("button", { name: "Women", exact: true });
    expect(await women.getAttribute("aria-pressed")).toBe("true");
    expect(await women.getAttribute("aria-disabled")).toBe("true");
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Press the last selected voice group", () => {
  let calls: number;
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await keepOnlyWomen(page);
    calls = api.calls.length;
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
  });
  it("requests no list and keeps focus on the group", async ({ page, api }) => {
    const women = page.getByRole("button", { name: "Women", exact: true });
    expect(await women.and(page.locator(":focus")).count()).toBe(1);
    expect(api.calls.length).toBe(calls);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Select a second voice group", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await keepOnlyWomen(page);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await voicesLoaded(page);
  });
  it("restores the action of the first group", async ({ page, api }) => {
    const women = page.getByRole("button", { name: "Women", exact: true });
    expect(await women.getAttribute("aria-disabled")).not.toBe("true");
    expect(api.calls.at(-1)?.body.groups).toEqual(["female", "male"]);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
