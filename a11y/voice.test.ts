import { beforeEach, describe, expect, it } from "vitest";
import { filterEnglishMen, openPicker, voicesLoaded } from "./voice-steps.ts";

describe("Voice picker", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
  });
  it("selects every voice", async ({ page }) => {
    expect(await page.locator("#voices-summary").textContent()).toBe("All 5 voices");
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Hover over Play", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await page.getByRole("button", { name: "Play", exact: true }).hover();
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Tab to a line button", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await page.getByRole("button", { name: "All 4", exact: true }).focus();
    await page.keyboard.press("Tab");
  });
  it("focuses the next button", async ({ page }) => {
    const english = page.getByRole("button", { name: "English", exact: true });
    expect(await english.and(page.locator(":focus")).count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Click a line button", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await page.getByRole("button", { name: "English", exact: true }).click();
    await voicesLoaded(page);
  });
  it("keeps focus on the button", async ({ page }) => {
    const english = page.getByRole("button", { name: "English", exact: true });
    expect(await english.and(page.locator(":focus")).count()).toBe(1);
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Press Space on a line button", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await page.getByRole("button", { name: "English", exact: true }).press("Space");
    await voicesLoaded(page);
  });
  it("requests the line and keeps focus on the button", async ({ page, api }) => {
    const english = page.getByRole("button", { name: "English", exact: true });
    expect(await english.and(page.locator(":focus")).count()).toBe(1);
    expect(api.calls.at(-1)?.body.line).toBe("en");
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Choose a language", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await page.locator("#lang").selectOption("en");
    await voicesLoaded(page);
  });
  it("lists the voices of the language", async ({ page }) => {
    expect(await page.locator("#voices-summary").textContent()).toBe("All 3 voices");
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

describe("Filter by language and group", () => {
  beforeEach(async ({ page, api }) => {
    await openPicker(page, api);
    await filterEnglishMen(page);
  });
  it("lists the voices left by both filters", async ({ page }) => {
    expect(await page.locator("#voices-summary").textContent()).toBe("All 2 voices");
  });
  it("is accessible", async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
