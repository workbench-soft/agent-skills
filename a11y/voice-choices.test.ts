import { beforeEach, describe, expect, it } from "vitest";
import { openFilteredChoices, openPicker, selectOnlyAva } from "./voice-steps.ts";

describe("Open the filtered voice choices", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await openFilteredChoices(page);
  });
  it("shows the panel and keeps the pitch", async ({ page }) => {
    expect(await page.locator("#voices-panel").isVisible()).toBe(true);
    expect(await page.locator("#pitch-value").textContent()).toBe("+5 Hz");
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Clear one voice", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await openFilteredChoices(page);
    await page.locator("input[type=checkbox][data-id]").first().click();
  });
  it("counts the selected voices", async ({ page }) => {
    expect(await page.locator("#voices-summary").textContent()).toBe("1 of 2 voices");
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Clear every voice", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await openFilteredChoices(page);
    await page.locator("#voices-none").click();
  });
  it("disables Play", async ({ page }) => {
    expect(await page.locator("#play").isDisabled()).toBe(true);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Search for a missing voice with no voice selected", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await openFilteredChoices(page);
    await page.locator("#voices-none").click();
    await page.locator("#voices-search").fill("unmatched voice");
  });
  it("lists no voice", async ({ page }) => {
    expect(await page.locator("input[type=checkbox][data-id]").count()).toBe(0);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Select the voices a search finds", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await selectOnlyAva(page);
  });
  it("selects only the found voice", async ({ page }) => {
    expect(await page.locator("#voices-summary").textContent()).toBe("1 of 2 voices");
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Close the choices with Escape", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await selectOnlyAva(page);
    await page.keyboard.press("Escape");
  });
  it("hides the panel and returns focus to its button", async ({ page }) => {
    expect(await page.locator("#voices-panel").isVisible()).toBe(false);
    expect(await page.locator("#voices-button:focus").count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
